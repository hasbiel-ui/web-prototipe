/*
 * Hero: WebGL fluid cursor reveal (mouse-trail displacement mask).
 *
 * Pipeline, all WebGL1, no dependencies, no build step:
 *   1. SIM   ping-pong framebuffers (192x240, RGBA8). The red channel is a "wetness" mask.
 *            Every frame: advect it with a slow noise flow, diffuse it a little, decay it.
 *   2. SPLAT the pointer path is stamped into the mask with soft additive brushes
 *            (interpolated along the segment, so fast flicks leave no gaps).
 *   3. DRAW  base photo and reveal photo are mixed through the mask. The mask gradient
 *            refracts the UVs (liquid edge) and a thin lime rim marks the fluid front.
 *
 * Fallbacks: no WebGL / file:// / context loss / reduced motion -> the plain <img> stays.
 * While idle the canvas is hidden (the <img> underneath is the same picture), so no GL
 * layer is composited and no frames are produced.
 */
(function () {
  'use strict';

  var visual = document.getElementById('heroVisual');
  var frame = document.getElementById('heroFrame');
  var media = document.getElementById('heroMedia');
  var img = document.getElementById('heroPhoto');
  var canvas = document.getElementById('heroCanvas');
  var sticker = document.querySelector('.helmet-sticker');
  var box = canvas && canvas.parentElement;   // sized wrapper: the canvas itself is display:none while idle
  if (!visual || !frame || !img || !canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var REVEAL_SRC = canvas.getAttribute('data-reveal') || 'assets/kimi-portrait.webp';
  var SIM_W = 192, SIM_H = 240;
  var BRUSH = 0.145;            // brush radius, in units of frame height
  var LIFE_MS = 2200;           // keep rendering this long after the last stamp

  var gl = null, ready = false, scheduled = false, visible = true;
  var P = {};                   // programs { update, splat, draw } with their uniform locations
  var sim = [null, null], cur = 0;
  var revealLoaded = false;
  var dprCap = window.matchMedia('(pointer: coarse)').matches ? 1.5 : 1.75;
  var slow = 0, sampled = 0;
  var t0 = performance.now(), last = t0, activeUntil = 0;

  var target = { x: 0.5, y: 0.5 }, pos = { x: 0.5, y: 0.5 }, prev = { x: 0.5, y: 0.5 };
  var inside = false, touched = false;
  var par = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 };
  var demo = { on: false, start: 0 };

  var VERT = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';

  var UPDATE = HEAD + [
    'uniform sampler2D uSim; uniform vec2 uTexel; uniform float uDt; uniform float uTime; varying vec2 vUv;',
    'vec2 flow(vec2 p){float t=uTime;',
    '  return vec2(sin(p.y*9.+t*.8)+.5*sin(p.y*19.-t*.6), cos(p.x*8.-t*.7)+.5*cos(p.x*17.+t*.5));}',
    'void main(){',
    '  vec2 uv=vUv-flow(vUv)*uDt*.03;',                       // slow organic drift
    '  float d=texture2D(uSim,uv).r*.4',
    '   +(texture2D(uSim,uv+vec2(uTexel.x,0.)*1.3).r+texture2D(uSim,uv-vec2(uTexel.x,0.)*1.3).r',
    '    +texture2D(uSim,uv+vec2(0.,uTexel.y)*1.3).r+texture2D(uSim,uv-vec2(0.,uTexel.y)*1.3).r)*.15;', // diffusion
    // 8-bit target: the subtractive term must exceed 1/255 per step or the mask never reaches zero
    '  d=d*exp(-uDt*1.1)-max(.003,.0036*uDt*60.);',
    '  gl_FragColor=vec4(max(d,0.),0.,0.,1.);',
    '}'
  ].join('\n');

  var SPLAT = HEAD + [
    'uniform vec2 uPos; uniform float uRadius; uniform float uAsp; uniform float uStrength; varying vec2 vUv;',
    'void main(){vec2 d=vUv-uPos; d.x*=uAsp; float f=exp(-dot(d,d)/(uRadius*uRadius));',
    '  gl_FragColor=vec4(f*uStrength,0.,0.,0.);}'
  ].join('\n');

  var DRAW = HEAD + [
    'uniform sampler2D uBase; uniform sampler2D uReveal; uniform sampler2D uSim;',
    'uniform vec2 uRes; uniform vec2 uBaseSize; uniform vec2 uRevSize; uniform vec2 uSimTexel; uniform float uRevZoom;',
    'varying vec2 vUv;',
    // object-fit: cover with an anchor (0..1) and optional zoom
    'vec2 cover(vec2 uv,vec2 isz,vec2 anc,float zoom){',
    '  float rs=uRes.x/uRes.y; float is=isz.x/isz.y;',
    '  vec2 s=rs>is?vec2(1.,is/rs):vec2(rs/is,1.); s/=zoom;',
    '  return uv*s+anc*(1.-s);}',
    'void main(){',
    '  float m=texture2D(uSim,vUv).r;',
    '  vec2 g=vec2(texture2D(uSim,vUv+vec2(uSimTexel.x,0.)).r-texture2D(uSim,vUv-vec2(uSimTexel.x,0.)).r,',
    '              texture2D(uSim,vUv+vec2(0.,uSimTexel.y)).r-texture2D(uSim,vUv-vec2(0.,uSimTexel.y)).r);',
    '  vec2 dir=g/(length(g)+.0001);',
    '  vec2 uv=clamp(vUv-g*.24-dir*.0015,vec2(.001),vec2(.999));', // visible glass-like refraction
    '  float edge=smoothstep(.14,.44,m);',
    '  vec3 b=texture2D(uBase,cover(uv,uBaseSize,vec2(1.,.5),1.)).rgb;',
    '  vec3 r0=texture2D(uReveal,cover(uv,uRevSize,vec2(.5,0.),uRevZoom)).rgb;',
    '  vec3 r1=texture2D(uReveal,cover(uv+dir*.0035,uRevSize,vec2(.5,0.),uRevZoom)).rgb;',
    '  vec3 r2=texture2D(uReveal,cover(uv-dir*.0035,uRevSize,vec2(.5,0.),uRevZoom)).rgb;',
    '  vec3 r=vec3(r1.r,r0.g,r2.b);',
    '  vec3 col=mix(b,r,edge);',
    // A narrow teal glass edge and subtle highlight make the reveal read clearly without a flat blob.
    '  float rim=smoothstep(.10,.23,m)*(1.-smoothstep(.38,.54,m))*smoothstep(.012,.075,length(g));',
    '  col=mix(col,vec3(.20,.86,.79),rim*.58);',
    '  col+=vec3(.08,.18,.17)*rim*.12;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(frag, names) {
    var pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(pr, 0, 'p');
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    var o = { id: pr };
    names.forEach(function (n) { o[n] = gl.getUniformLocation(pr, n); });
    return o;
  }
  function texture(unit, source) {
    var t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // throws SecurityError on file:// (tainted image); the caller falls back to the <img>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  }
  function fbo() {
    var t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIM_W, SIM_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    var f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('FBO incomplete');
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex: t, fb: f };
  }

  function initGL() {
    gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    P.update = program(UPDATE, ['uSim', 'uTexel', 'uDt', 'uTime']);
    P.splat = program(SPLAT, ['uPos', 'uRadius', 'uAsp', 'uStrength']);
    P.draw = program(DRAW, ['uBase', 'uReveal', 'uSim', 'uRes', 'uBaseSize', 'uRevSize', 'uSimTexel', 'uRevZoom']);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var baseTex = texture(0, img);                 // unit 0: hero photo
    var revTex = texture(1, img);                  // unit 1: reveal photo (placeholder until it loads)
    sim[0] = fbo(); sim[1] = fbo();

    var rv = new Image();
    rv.decoding = 'async';
    rv.onload = function () {
      try {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, revTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rv);
        P.revSize = [rv.naturalWidth, rv.naturalHeight];
        revealLoaded = true;
      } catch (e) { /* keep placeholder: effect degrades to refraction only */ }
    };
    rv.src = REVEAL_SRC;
    P.revSize = [img.naturalWidth, img.naturalHeight];
    P.baseSize = [img.naturalWidth, img.naturalHeight];
    return true;
  }

  function resize() {
    if (!ready) return;
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    var w = Math.round(box.clientWidth * dpr);
    var h = Math.round(box.clientHeight * dpr);
    if (w < 2 || h < 2) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    request();
  }

  function stamp(x, y, strength) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, sim[cur].fb);
    gl.viewport(0, 0, SIM_W, SIM_H);
    gl.useProgram(P.splat.id);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(P.splat.uPos, x, y);
    gl.uniform1f(P.splat.uRadius, BRUSH);
    gl.uniform1f(P.splat.uAsp, box.clientWidth / Math.max(1, box.clientHeight));
    gl.uniform1f(P.splat.uStrength, strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }

  function stampSegment(a, b, strength) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var n = Math.min(18, Math.max(1, Math.ceil(dist / (BRUSH * 0.36))));
    for (var i = 1; i <= n; i++) stamp(a.x + dx * i / n, a.y + dy * i / n, strength);
  }

  function request() {
    if (scheduled || !ready || !visible) return;
    scheduled = true;
    requestAnimationFrame(tick);
  }

  function tick(now) {
    scheduled = false;
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    var wasLive = frame.classList.contains('gl-live');

    // --- 1. simulate: advect + diffuse + decay (reads sim[cur], writes sim[1-cur])
    var nxt = 1 - cur;
    gl.bindFramebuffer(gl.FRAMEBUFFER, sim[nxt].fb);
    gl.viewport(0, 0, SIM_W, SIM_H);
    gl.useProgram(P.update.id);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, sim[cur].tex);
    gl.uniform1i(P.update.uSim, 2);
    gl.uniform2f(P.update.uTexel, 1 / SIM_W, 1 / SIM_H);
    gl.uniform1f(P.update.uDt, dt);
    gl.uniform1f(P.update.uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cur = nxt;

    // --- 2. stamp pointer / demo path into the mask
    pos.x += (target.x - pos.x) * (1 - Math.exp(-dt * 22));
    pos.y += (target.y - pos.y) * (1 - Math.exp(-dt * 22));
    var painted = false;
    if (demo.on) {
      var u = (now - demo.start) / 1000;
      if (u > 1.5 || touched) demo.on = false;
      else {
        var d = { x: 0.5 + 0.2 * Math.sin(u * 3.1 + 0.4), y: 0.42 + 0.17 * Math.sin(u * 6.2 + 1.2) };
        if (u > 0.04) stampSegment(prev, d, 0.85);
        prev.x = d.x; prev.y = d.y; painted = true;
      }
    }
    if (inside) {
      stampSegment(prev, pos, 0.92);
      stamp(pos.x, pos.y, 0.32);                 // hovering keeps the window open
      prev.x = pos.x; prev.y = pos.y; painted = true;
    }
    if (painted) activeUntil = now + LIFE_MS;

    // --- parallax (springy, same feel as before)
    var pf = 1 - Math.exp(-dt * 6);
    par.x += (par.tx - par.x) * pf; par.y += (par.ty - par.y) * pf; par.r += (par.tr - par.r) * pf;
    media.style.setProperty('--px', par.x.toFixed(2) + 'px');
    media.style.setProperty('--py', par.y.toFixed(2) + 'px');
    if (sticker) sticker.style.setProperty('--r', (8 + par.r).toFixed(2) + 'deg');

    // --- 3. draw to the canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(P.draw.id);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, sim[cur].tex);
    gl.uniform1i(P.draw.uBase, 0); gl.uniform1i(P.draw.uReveal, 1); gl.uniform1i(P.draw.uSim, 2);
    gl.uniform2f(P.draw.uRes, canvas.width, canvas.height);
    gl.uniform2f(P.draw.uBaseSize, P.baseSize[0], P.baseSize[1]);
    gl.uniform2f(P.draw.uRevSize, P.revSize[0], P.revSize[1]);
    gl.uniform2f(P.draw.uSimTexel, 1 / SIM_W, 1 / SIM_H);
    gl.uniform1f(P.draw.uRevZoom, 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!wasLive) frame.classList.add('gl-ready', 'gl-live');   // show the canvas only after its first frame is drawn

    // adaptive quality for weak GPUs / software rendering
    if (++sampled === 24) {
      if (slow > 14 && dprCap > 0.6) { dprCap = Math.max(0.6, dprCap * 0.7); resize(); }
      sampled = 0; slow = 0;
    } else if (dt > 0.034) slow++;

    var parMoving = Math.abs(par.tx - par.x) + Math.abs(par.ty - par.y) + Math.abs(par.tr - par.r) > 0.02;
    if (inside || demo.on || now < activeUntil || parMoving) request();
    else frame.classList.remove('gl-live');                     // idle: <img> underneath is the same picture
  }

  function toUv(e) {
    var r = box.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
  }

  function bind() {
    visual.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      var p = toUv(e);
      target.x = pos.x = prev.x = p.x; target.y = pos.y = prev.y = p.y;
      inside = true; touched = true; request();
    });
    visual.addEventListener('pointerdown', function (e) {
      var p = toUv(e);
      target.x = pos.x = prev.x = p.x; target.y = pos.y = prev.y = p.y;
      inside = true; touched = true; request();
    });
    visual.addEventListener('pointermove', function (e) {
      var p = toUv(e);
      target.x = p.x; target.y = p.y;
      if (e.pointerType !== 'touch') {
        var rect = visual.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        par.tx = -nx * 14; par.ty = -ny * 10; par.tr = nx * 7;
      }
      request();
    });
    function leave() { inside = false; par.tx = par.ty = par.tr = 0; request(); }
    visual.addEventListener('pointerleave', leave);
    visual.addEventListener('pointercancel', leave);
    visual.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') leave(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) request(); else frame.classList.remove('gl-live');
      }).observe(frame);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(box);
    else window.addEventListener('resize', resize);

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); ready = false;
      frame.classList.remove('gl-ready', 'gl-live');
    });
  }

  function start() {
    try { if (!initGL()) return; }
    catch (err) { if (window.console) console.warn('Hero fluid reveal disabled:', err.message || err); return; }
    ready = true;
    resize();
    bind();
    // after the entrance animation: one scripted stroke so the effect is discoverable (also on touch)
    window.setTimeout(function () {
      if (touched) return;
      demo.on = true; demo.start = performance.now(); last = demo.start; request();
    }, 1900);
  }

  if (img.complete && img.naturalWidth) start();
  else img.addEventListener('load', start, { once: true });
})();
