/*!
 * Kimi Fluid Reveal - WebGL fluid-mask image reveal (cursor trail displacement mask)
 * Zero dependencies, single file, WebGL1.
 *
 * What it does
 *   A full-bleed canvas draws a cut-out portrait (base) on a paper background with faint contour lines.
 *   Moving the pointer paints thin, tapered, near-horizontal "slash" ribbons into a small simulation
 *   texture (max-blended anisotropic brushes that follow the slope of the movement). The ribbons are
 *   advected by a slow noise flow and fade out. Wherever the mask is on, a second cut-out (the reveal,
 *   Kimi in his 2026 helmet) is shown over a grey smoke background, with a little refraction on the edges.
 *
 * Usage
 *   <div class="hero" data-kimi-reveal
 *        data-base="assets/kimi-straight.webp"
 *        data-reveal="assets/kimi-helmet-on.webp"></div>
 *   <script src="kimi-fluid-reveal.js"></script>          // auto-inits every [data-kimi-reveal]
 *   or:  var fx = KimiFluidReveal.init(el, { base:'..', reveal:'..' });  fx.destroy();
 *
 * Both images must be RGBA with identical pixel size and framing (transparent background).
 * Fallbacks: no WebGL / load error -> the <img class="kfr-fallback"> inside the container stays visible.
 * Reduced motion -> static portrait, no pointer effect.
 */
(function (root) {
  'use strict';

  var DEFAULTS = {
    base: 'assets/kimi-straight.webp',
    reveal: 'assets/kimi-helmet-on.webp',
    paper: '#f7f7f3',          // page background colour
    heightRatio: 0.9,          // portrait height as a share of the container height (bottom aligned)
    maxWidthRatio: 1.35,       // ...but never wider than this share of the container width (bigger on phones)
    lifeMs: 2600,              // keep simulating this long after the last brush stamp
    intro: true                // scripted strokes on load so the effect is discoverable (also on touch)
  };

  var VERT = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';

  // ---- 1. simulation: advect (slow noise flow), tiny diffusion, decay ----------------------------
  var UPDATE = HEAD + [
    'uniform sampler2D uSim; uniform vec2 uTexel; uniform float uDt; uniform float uTime; varying vec2 vUv;',
    'vec2 flow(vec2 p){float t=uTime;',
    '  return vec2(sin(p.y*7.+t*.9)+.5*sin(p.y*17.-t*.7), cos(p.x*6.-t*.8)+.5*cos(p.x*15.+t*.6));}',
    'void main(){',
    '  vec2 uv=vUv-flow(vUv)*uDt*.02;',
    '  float d=texture2D(uSim,uv).r*.6',
    '    +(texture2D(uSim,uv+vec2(uTexel.x,0.)).r+texture2D(uSim,uv-vec2(uTexel.x,0.)).r',
    '     +texture2D(uSim,uv+vec2(0.,uTexel.y)).r+texture2D(uSim,uv-vec2(0.,uTexel.y)).r)*.1;',
    // 8-bit target: the subtractive term must stay above 1/255 per step or the mask never reaches zero
    '  d=d*exp(-uDt*.55)-max(.003,.0026*uDt*60.);',
    '  gl_FragColor=vec4(max(d,0.),0.,0.,1.);',
    '}'
  ].join('\n');

  // ---- 2. brush: anisotropic gaussian (long along dir, thin across) -------------------------------
  var SPLAT = HEAD + [
    'uniform vec2 uPos; uniform vec2 uDir; uniform vec2 uSig; uniform float uAsp; uniform float uStrength; varying vec2 vUv;',
    'void main(){',
    '  vec2 d=vUv-uPos; d.x*=uAsp;',
    '  float a=dot(d,uDir); float b=dot(d,vec2(-uDir.y,uDir.x));',
    '  float f=exp(-(a*a/(2.*uSig.x*uSig.x)+b*b/(2.*uSig.y*uSig.y)));',
    '  gl_FragColor=vec4(f*uStrength,0.,0.,1.);',
    '}'
  ].join('\n');

  // ---- 3. composite -------------------------------------------------------------------------------
  var DRAW = HEAD + [
    'uniform sampler2D uBase; uniform sampler2D uReveal; uniform sampler2D uSim;',
    'uniform vec2 uRes; uniform vec2 uImg; uniform float uScale; uniform vec2 uOff; uniform vec2 uSimTexel;',
    'uniform vec3 uPaper; uniform float uTime;',
    'varying vec2 vUv;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vnoise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return v;}',
    // faint topographic contour lines (page background, both layers)
    'float contours(vec2 q){float h=fbm(q*1.5+3.1);float c=abs(fract(h*10.)-.5);return 1.-smoothstep(.0,.022,c);}',
    'vec3 paperBg(vec2 q){return mix(uPaper,vec3(.62,.62,.60),contours(q)*.16);}',
    // grey smoke streaks (background of the revealed layer), stretched horizontally like the reference
    'vec3 smokeBg(vec2 q){',
    '  float s=fbm(q*vec2(.9,3.2)+vec2(uTime*.02,0.));',
    '  s=fbm(q*vec2(.8,2.6)+s*1.8+4.);',
    '  float sm=smoothstep(.38,.72,s);',
    '  vec3 g=mix(uPaper,vec3(.76,.76,.74),sm*.95);',
    '  return mix(g,vec3(.6,.6,.58),contours(q)*.12);}',
    // Premultiplied subject samples. Keep sampler uniforms out of function parameters
    // for broad GLSL ES 1.00 driver compatibility.
    'vec2 subjectUv(vec2 px){',
    '  return vec2((px.x-uRes.x*.5-uOff.x)/uScale/uImg.x+.5,(px.y-uOff.y)/uScale/uImg.y);}',
    'float subjectEdge(vec2 uv){return smoothstep(0.,.05,uv.x)*(1.-smoothstep(.95,1.,uv.x));}',
    'vec4 baseSubject(vec2 px){',
    '  vec2 uv=subjectUv(px);',
    '  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(0.);',
    '  return texture2D(uBase,uv)*subjectEdge(uv);}',
    'vec4 revealSubject(vec2 px){',
    '  vec2 uv=subjectUv(px);',
    '  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(0.);',
    '  // Fit the helmet to Kimi\'s head without resizing the body layer.',
    '  float fit=smoothstep(.24,.43,uv.y);',
    '  vec2 anchor=vec2(.50,.67);',
    '  vec2 fitted=anchor+(uv-anchor)*vec2(1.12,1.08);',
    '  fitted.x+=.008*fit;',
    '  uv=mix(uv,fitted,fit);',
    '  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(0.);',
    '  return texture2D(uReveal,uv)*subjectEdge(uv);}',
    'void main(){',
    '  float asp=uRes.x/uRes.y;',
    '  vec2 q=vec2(vUv.x*asp,vUv.y);',
    '  float m=texture2D(uSim,vUv).r;',
    '  vec2 g=vec2(texture2D(uSim,vUv+vec2(uSimTexel.x,0.)).r-texture2D(uSim,vUv-vec2(uSimTexel.x,0.)).r,',
    '              texture2D(uSim,vUv+vec2(0.,uSimTexel.y)).r-texture2D(uSim,vUv-vec2(0.,uSimTexel.y)).r);',
    '  vec2 px=vUv*uRes-g*uRes.y*.035;',                        // liquid refraction along the ribbon edge
    '  vec4 b=baseSubject(px); vec4 r=revealSubject(px);',
    '  vec3 colB=b.rgb+paperBg(q)*(1.-b.a);',
    '  vec3 colR=r.rgb+b.rgb*(1.-r.a)+smokeBg(q)*(1.-r.a)*(1.-b.a);',
    '  float edge=smoothstep(.30,.345,m);',                      // hard, clean slice edge
    '  vec3 col=mix(colB,colR,edge);',
    '  float inner=smoothstep(.30,.50,m);',
    '  col*=1.-.10*edge*(1.-inner);',                            // faint inner shade on the cut',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function hex(c) {
    c = String(c).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function init(el, options) {
    var o = {};
    var k;
    for (k in DEFAULTS) o[k] = DEFAULTS[k];
    for (k in (options || {})) o[k] = options[k];
    if (el.dataset) {
      if (el.dataset.base) o.base = el.dataset.base;
      if (el.dataset.reveal) o.reveal = el.dataset.reveal;
      if (el.dataset.paper) o.paper = el.dataset.paper;
    }

    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return { destroy: function () {} };
    var coarse = root.matchMedia && root.matchMedia('(pointer: coarse)').matches;
    var canvas = document.createElement('canvas');
    canvas.className = 'kfr-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);

    var gl = null, P = {}, sim = [null, null], cur = 0, SW = 0, SH = 0;
    var baseTex, revTex, imgW = 0, imgH = 0;
    var minmax = null, ready = false, destroyed = false, scheduled = false, visible = true, rafId = 0;
    var dpr = 1, dprCap = coarse ? 1.5 : 1.75, slow = 0, sampled = 0;
    var W = 1, H = 1, scale = 1;
    var t0 = performance.now(), last = t0, activeUntil = 0;
    var target = { x: .5, y: .5 }, pos = { x: .5, y: .5 }, prev = { x: .5, y: .5 };
    var vel = { x: 0, y: 0 }, brush = { dx: 1, dy: 0, sa: .12, sb: .03 };
    var inside = false, touched = false, par = { x: 0, y: 0, tx: 0, ty: 0 };
    var intro = null, cleanup = [];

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
      var u = { id: pr };
      names.forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
      return u;
    }
    function imageTexture(unit, image) {
      var t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); // SecurityError on file:// -> caught
      return t;
    }
    function makeFbo() {
      var t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SW, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      var f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('FBO incomplete');
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex: t, fb: f };
    }
    function killFbo(f) { if (f) { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.tex); } }

    function layout() {
      var s = Math.min(o.heightRatio * H / imgH, o.maxWidthRatio * W / imgW);
      scale = s; // css px per image px
    }
    // image pixel (from top-left) -> viewport uv (origin bottom-left)
    function imgToUv(ix, iy) {
      var x = (ix - imgW / 2) * scale + W / 2 + par.x;
      var y = (imgH - iy) * scale + par.y * -1;
      return { x: x / W, y: y / H };
    }

    function resize() {
      if (!ready || destroyed) return;
      var r = el.getBoundingClientRect();
      W = Math.max(2, r.width); H = Math.max(2, r.height);
      dpr = Math.min(root.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      layout();
      var nsw = coarse ? 448 : 640;
      var nsh = clamp(Math.round(nsw * H / W), 160, 800);
      if (nsw !== SW || nsh !== SH) {
        killFbo(sim[0]); killFbo(sim[1]);
        SW = nsw; SH = nsh; sim[0] = makeFbo(); sim[1] = makeFbo(); cur = 0;
      }
      request(true);
    }

    function stamp(x, y, strength) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sim[cur].fb);
      gl.viewport(0, 0, SW, SH);
      gl.useProgram(P.splat.id);
      gl.enable(gl.BLEND);
      if (minmax) { gl.blendEquation(minmax.MAX_EXT); gl.blendFunc(gl.ONE, gl.ONE); }
      else { gl.blendFunc(gl.ONE, gl.ONE); strength *= .55; }
      gl.uniform2f(P.splat.uPos, x, y);
      gl.uniform2f(P.splat.uDir, brush.dx, brush.dy);
      gl.uniform2f(P.splat.uSig, brush.sa, brush.sb);
      gl.uniform1f(P.splat.uAsp, W / H);
      gl.uniform1f(P.splat.uStrength, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (minmax) gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    function stampSegment(ax, ay, bx, by, strength) {
      var dx = (bx - ax) * W / H, dy = by - ay;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var n = clamp(Math.ceil(dist / .028), 1, 14);
      for (var i = 1; i <= n; i++) stamp(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, strength);
    }
    // brush follows the SLOPE of the movement but is always kept close to horizontal (the "slash" look)
    function setBrush(vx, vy, dt) {
      var sx = vx * W / H, speed = Math.sqrt(sx * sx + vy * vy);
      var tilt = clamp(vy / (Math.abs(sx) + .25) * (sx < 0 ? -1 : 1), -.45, .45); // slope of the stroke, whichever way it goes
      var len = Math.sqrt(1 + tilt * tilt);
      brush.dx += (1 / len - brush.dx) * .35; brush.dy += (tilt / len - brush.dy) * .35;
      var n = Math.sqrt(brush.dx * brush.dx + brush.dy * brush.dy) || 1; brush.dx /= n; brush.dy /= n;
      brush.sa += ((.075 + clamp(speed * .11, 0, .2)) - brush.sa) * .3;
      brush.sb += (.021 - brush.sb) * .3;
      return speed;
    }

    function request(force) {
      if (scheduled || !ready || destroyed || (!visible && !force)) return;
      scheduled = true;
      rafId = root.requestAnimationFrame(tick);
    }

    function tick(now) {
      scheduled = false;
      if (destroyed) return;
      var dt = clamp((now - last) / 1000, .001, .05); last = now;

      // 1. simulate
      var nxt = 1 - cur;
      gl.bindFramebuffer(gl.FRAMEBUFFER, sim[nxt].fb);
      gl.viewport(0, 0, SW, SH);
      gl.useProgram(P.update.id);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sim[cur].tex);
      gl.uniform1i(P.update.uSim, 2);
      gl.uniform2f(P.update.uTexel, 1 / SW, 1 / SH);
      gl.uniform1f(P.update.uDt, dt);
      gl.uniform1f(P.update.uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      cur = nxt;

      // 2. paint
      var follow = 1 - Math.exp(-dt * 20), painted = false;
      var px = pos.x, py = pos.y;
      pos.x += (target.x - pos.x) * follow; pos.y += (target.y - pos.y) * follow;
      var vx = (pos.x - px) / dt, vy = (pos.y - py) / dt;
      vel.x += (vx - vel.x) * .4; vel.y += (vy - vel.y) * .4;
      if (intro) {
        var u = (now - intro.start) / 1000, pth = intro.path(u);
        if (!pth) intro = null;
        else {
          var ivx = (pth.x - prev.x) / dt, ivy = (pth.y - prev.y) / dt;
          if (u > .03) { setBrush(ivx, ivy, dt); stampSegment(prev.x, prev.y, pth.x, pth.y, .95); }
          prev.x = pth.x; prev.y = pth.y; painted = true;
        }
      }
      var pointerMoving = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > .0007;
      if (inside && pointerMoving) {
        var sp = setBrush(vel.x, vel.y, dt);
        stampSegment(prev.x, prev.y, pos.x, pos.y, sp > .05 ? .95 : .8);
        prev.x = pos.x; prev.y = pos.y; painted = true;
      }
      if (painted) activeUntil = now + o.lifeMs;

      par.x += (par.tx - par.x) * (1 - Math.exp(-dt * 5));
      par.y += (par.ty - par.y) * (1 - Math.exp(-dt * 5));

      // 3. draw
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(P.draw.id);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sim[cur].tex);
      gl.uniform1i(P.draw.uBase, 0); gl.uniform1i(P.draw.uReveal, 1); gl.uniform1i(P.draw.uSim, 2);
      gl.uniform2f(P.draw.uRes, canvas.width, canvas.height);
      gl.uniform2f(P.draw.uImg, imgW, imgH);
      gl.uniform1f(P.draw.uScale, scale * dpr);
      gl.uniform2f(P.draw.uOff, par.x * dpr, par.y * dpr);
      gl.uniform2f(P.draw.uSimTexel, 1 / SW, 1 / SH);
      gl.uniform3f(P.draw.uPaper, P.paper[0], P.paper[1], P.paper[2]);
      gl.uniform1f(P.draw.uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!el.classList.contains('kfr-ready')) el.classList.add('kfr-ready');

      // adaptive quality (weak GPUs / software rendering)
      if (++sampled === 24) {
        if (slow > 14 && dprCap > .6) { dprCap = Math.max(.6, dprCap * .7); sampled = 0; slow = 0; resize(); return; }
        sampled = 0; slow = 0;
      } else if (dt > .034) slow++;

      var parMoving = Math.abs(par.tx - par.x) + Math.abs(par.ty - par.y) > .05;
      if ((inside && pointerMoving) || intro || now < activeUntil || parMoving) request();
    }

    function toUv(e) {
      var r = el.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
    }
    function on(target_, type, fn, opt) { target_.addEventListener(type, fn, opt); cleanup.push(function () { target_.removeEventListener(type, fn, opt); }); }

    function bind() {
      on(el, 'pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        var p = toUv(e); target.x = pos.x = prev.x = p.x; target.y = pos.y = prev.y = p.y;
        inside = true; touched = true; intro = null; request();
      });
      on(el, 'pointerdown', function (e) {
        var p = toUv(e); target.x = pos.x = prev.x = p.x; target.y = pos.y = prev.y = p.y;
        inside = true; touched = true; intro = null;
        activeUntil = performance.now() + o.lifeMs;
        request();
      });
      on(el, 'pointermove', function (e) {
        var p = toUv(e); target.x = p.x; target.y = p.y;
        if (e.pointerType !== 'touch') { par.tx = -(p.x - .5) * 14; par.ty = (p.y - .5) * 8; }
        inside = true; activeUntil = performance.now() + o.lifeMs; request();
      });
      function leave() { inside = false; par.tx = par.ty = 0; request(); }
      on(el, 'pointerleave', leave); on(el, 'pointercancel', leave);
      on(el, 'pointerup', function (e) { if (e.pointerType === 'touch') leave(); });
      on(canvas, 'webglcontextlost', function (e) { e.preventDefault(); ready = false; el.classList.add('kfr-failed'); el.classList.remove('kfr-ready'); });
      on(root.document, 'visibilitychange', function () {
        if (root.document.hidden) { if (scheduled) root.cancelAnimationFrame(rafId); scheduled = false; }
        else request();
      });
    }

    // scripted strokes: one across eye level, one back across mouth level
    function startIntro() {
      if (!o.intro || touched || reduce) return;
      var eyeY = imgToUv(0, Math.round(imgH * 431 / 1214)).y;
      var mouthY = imgToUv(0, Math.round(imgH * 640 / 1214)).y;
      intro = {
        start: performance.now(),
        path: function (u) {
          if (u > 1.7) return null;
          if (u < .85) { var a = u / .85; a = a * a * (3 - 2 * a); return { x: .30 + .42 * a, y: eyeY + .018 * Math.sin(a * 3.1) + .02 * a }; }
          if (u < 1.0) return { x: .72, y: eyeY + .02 };
          var b = clamp((u - 1.0) / .7, 0, 1); b = b * b * (3 - 2 * b);
          return { x: .70 - .38 * b, y: mouthY + .02 - .035 * b };
        }
      };
      var p0 = intro.path(.0); prev.x = p0.x; prev.y = p0.y; last = performance.now();
      request();
    }

    function setup(baseImg, revImg) {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('no webgl');
      minmax = gl.getExtension('EXT_blend_minmax');
      P.update = program(UPDATE, ['uSim', 'uTexel', 'uDt', 'uTime']);
      P.splat = program(SPLAT, ['uPos', 'uDir', 'uSig', 'uAsp', 'uStrength']);
      P.draw = program(DRAW, ['uBase', 'uReveal', 'uSim', 'uRes', 'uImg', 'uScale', 'uOff', 'uSimTexel', 'uPaper', 'uTime']);
      P.paper = hex(o.paper);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      imgW = baseImg.naturalWidth; imgH = baseImg.naturalHeight;
      baseTex = imageTexture(0, baseImg); revTex = imageTexture(1, revImg);
      ready = true;
      resize();
      if (!reduce) {
        bind();
        if ('IntersectionObserver' in root) {
          var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) request(); });
          io.observe(el); cleanup.push(function () { io.disconnect(); });
        }
        root.setTimeout(startIntro, 700);
      }
      if ('ResizeObserver' in root) { var ro = new ResizeObserver(resize); ro.observe(el); cleanup.push(function () { ro.disconnect(); }); }
      else on(root, 'resize', resize);
    }

    function load(src, cb) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { cb(im); }; im.onerror = function () { fail('image failed: ' + src); };
      im.src = src;
    }
    function fail(msg) { if (root.console) console.warn('[KimiFluidReveal] disabled:', msg); el.classList.add('kfr-failed'); }

    var baseImg = null, revImg = null;
    function maybeStart() {
      if (!baseImg || !revImg || destroyed) return;
      if (baseImg.naturalWidth !== revImg.naturalWidth || baseImg.naturalHeight !== revImg.naturalHeight) { fail('base and reveal must have identical pixel size'); return; }
      try { setup(baseImg, revImg); } catch (err) { fail(err.message || err); }
    }
    load(o.base, function (im) { baseImg = im; maybeStart(); });
    load(o.reveal, function (im) { revImg = im; maybeStart(); });

    return {
      destroy: function () {
        destroyed = true; cleanup.forEach(function (f) { f(); });
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        el.classList.remove('kfr-ready');
      },
      canvas: canvas
    };
  }

  function auto() {
    var list = document.querySelectorAll('[data-kimi-reveal]');
    for (var i = 0; i < list.length; i++) init(list[i]);
  }
  root.KimiFluidReveal = { init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})(window);