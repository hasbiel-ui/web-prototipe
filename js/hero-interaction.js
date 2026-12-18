import * as THREE from 'three';

(() => {
  'use strict';

  const visual = document.getElementById('heroVisual');
  const frame = document.getElementById('heroFrame');
  const photo = document.getElementById('heroPhoto');
  const canvas = document.getElementById('heroCanvas');
  if (!visual || !frame || !photo || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const revealUrl = canvas.dataset.reveal || 'assets/kimi-helmet-2026.webp';
  const pointer = new THREE.Vector2(0.5, 0.7);
  const targetPointer = pointer.clone();
  const previousPointer = pointer.clone();
  const velocity = new THREE.Vector2();
  const state = {
    inside: false,
    pointerDown: false,
    pointerType: 'mouse',
    lastMove: 0,
    fadeUntil: 0,
    raf: 0,
    visible: true,
    ready: false,
    demoStart: 0,
    demoDone: false,
    lastFrame: 0,
  };

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  function loadTexture(url) {
    return new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });
  }

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  // Ping-pong fluid mask: a mouse segment is painted into a decaying, gently advected field.
  const simulationShader = /* glsl */ `
    precision highp float;
    uniform sampler2D uPrevious;
    uniform vec2 uPointer;
    uniform vec2 uPreviousPointer;
    uniform vec2 uVelocity;
    uniform vec2 uTexel;
    uniform float uAspect;
    uniform float uDelta;
    uniform float uTime;
    uniform float uPainting;
    varying vec2 vUv;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 345.45));
      p += dot(p, p + 34.345);
      return fract(p.x * p.y);
    }

    float noise2(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += noise2(p) * amplitude;
        p *= 2.02;
        amplitude *= 0.5;
      }
      return value;
    }

    float segmentDistance(vec2 p, vec2 a, vec2 b) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      float denom = max(dot(ba, ba), 0.00001);
      float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
      return length(pa - ba * h);
    }

    void main() {
      vec2 flow = vec2(
        sin(vUv.y * 18.0 + uTime * 0.73) + 0.45 * sin(vUv.y * 39.0 - uTime * 0.41),
        cos(vUv.x * 14.0 - uTime * 0.66) + 0.35 * cos(vUv.x * 31.0 + uTime * 0.52)
      );
      vec2 advectedUv = clamp(vUv - uVelocity * uDelta * 0.18 + flow * uDelta * 0.0016,
                              vec2(0.001), vec2(0.999));
      float oldMask = texture2D(uPrevious, advectedUv).r;
      float softMask = (
        oldMask * 4.0 +
        texture2D(uPrevious, advectedUv + vec2(uTexel.x, 0.0)).r +
        texture2D(uPrevious, advectedUv - vec2(uTexel.x, 0.0)).r +
        texture2D(uPrevious, advectedUv + vec2(0.0, uTexel.y)).r +
        texture2D(uPrevious, advectedUv - vec2(0.0, uTexel.y)).r
      ) / 8.0;
      oldMask = mix(oldMask, softMask, 0.16) * exp(-uDelta * 1.22);

      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPreviousPointer.x * uAspect, uPreviousPointer.y);
      vec2 b = vec2(uPointer.x * uAspect, uPointer.y);
      float distanceToTrail = segmentDistance(p, a, b);

      float grain = fbm(vUv * vec2(8.0, 26.0) + vec2(uTime * 0.14, -uTime * 0.22));
      float fray = (grain - 0.5) * 0.023 + sin(vUv.x * 34.0 - uTime * 1.3) * 0.006;
      float width = 0.050 + grain * 0.014;
      float ribbon = 1.0 - smoothstep(width + fray, width + fray + 0.026, distanceToTrail);
      float brightCore = 1.0 - smoothstep(0.013, 0.035, distanceToTrail);
      float stroke = max(ribbon, brightCore * 0.72);
      float result = max(oldMask, stroke * uPainting);

      gl_FragColor = vec4(result, result, result, 1.0);
    }
  `;

  const displayShader = /* glsl */ `
    precision highp float;
    uniform sampler2D uBase;
    uniform sampler2D uHelmet;
    uniform sampler2D uMask;
    uniform vec2 uResolution;
    uniform vec2 uBaseSize;
    uniform vec2 uMaskTexel;
    uniform vec2 uHelmetCenter;
    uniform vec2 uHelmetScale;
    uniform float uTime;
    varying vec2 vUv;

    vec2 coverUv(vec2 uv, vec2 imageSize, vec2 viewportSize) {
      float viewportAspect = viewportSize.x / viewportSize.y;
      float imageAspect = imageSize.x / imageSize.y;
      vec2 scale = viewportAspect > imageAspect
        ? vec2(1.0, imageAspect / viewportAspect)
        : vec2(viewportAspect / imageAspect, 1.0);
      return (uv - 0.5) * scale + 0.5;
    }

    float helmetSilhouette(vec2 p) {
      vec2 v[12];
      v[0]  = vec2(0.710, 0.089);
      v[1]  = vec2(0.844, 0.195);
      v[2]  = vec2(0.939, 0.383);
      v[3]  = vec2(0.935, 0.638);
      v[4]  = vec2(0.860, 0.883);
      v[5]  = vec2(0.619, 0.936);
      v[6]  = vec2(0.160, 0.896);
      v[7]  = vec2(0.065, 0.540);
      v[8]  = vec2(0.123, 0.256);
      v[9]  = vec2(0.219, 0.136);
      v[10] = vec2(0.387, 0.057);
      v[11] = vec2(0.549, 0.042);

      float inside = 0.0;
      float edgeDistance = 1.0;
      for (int i = 0; i < 12; i++) {
        int j = (i + 1) % 12;
        vec2 a = v[i];
        vec2 b = v[j];
        bool crosses = ((a.y > p.y) != (b.y > p.y));
        float xAtY = (b.x - a.x) * (p.y - a.y) / (b.y - a.y + 0.000001) + a.x;
        if (crosses && p.x < xAtY) inside = 1.0 - inside;
        vec2 edge = b - a;
        float t = clamp(dot(p - a, edge) / max(dot(edge, edge), 0.000001), 0.0, 1.0);
        edgeDistance = min(edgeDistance, length(p - (a + edge * t)));
      }
      return inside * smoothstep(0.0, 0.012, edgeDistance);
    }

    void main() {
      float mask = texture2D(uMask, vUv).r;
      float leftMask  = texture2D(uMask, vUv - vec2(uMaskTexel.x, 0.0)).r;
      float rightMask = texture2D(uMask, vUv + vec2(uMaskTexel.x, 0.0)).r;
      float downMask  = texture2D(uMask, vUv - vec2(0.0, uMaskTexel.y)).r;
      float upMask    = texture2D(uMask, vUv + vec2(0.0, uMaskTexel.y)).r;
      vec2 gradient = vec2(rightMask - leftMask, upMask - downMask);

      vec2 baseUv = coverUv(vUv, uBaseSize, uResolution);
      vec2 liquidOffset = gradient * 0.078;
      liquidOffset += vec2(
        sin(vUv.y * 27.0 + uTime * 0.8),
        cos(vUv.x * 25.0 - uTime * 0.7)
      ) * mask * 0.0025;
      vec4 base = texture2D(uBase, clamp(baseUv + liquidOffset * 0.18,
                                         vec2(0.001), vec2(0.999)));

      // The hidden helmet is aligned to Kimi's head; only the moving brush mask reveals it.
      vec2 screenTop = vec2(vUv.x, 1.0 - vUv.y);
      vec2 helmetTopUv = (screenTop - uHelmetCenter) / uHelmetScale + 0.5;
      vec2 helmetUv = vec2(helmetTopUv.x, 1.0 - helmetTopUv.y);
      vec4 helmet = texture2D(uHelmet, clamp(helmetUv, vec2(0.001), vec2(0.999)));
      float silhouette = helmetSilhouette(helmetTopUv);
      float reveal = smoothstep(0.12, 0.48, mask) * silhouette;

      vec3 colour = mix(base.rgb, helmet.rgb, reveal);

      // A torn, liquid edge: restrained teal-green glow and a pale fluid fringe.
      float rim = smoothstep(0.012, 0.075, mask) *
                  (1.0 - smoothstep(0.24, 0.42, mask)) *
                  smoothstep(0.004, 0.055, length(gradient));
      float fringe = smoothstep(0.012, 0.06, mask) *
                     (1.0 - smoothstep(0.075, 0.19, mask));
      colour = mix(colour, vec3(0.72, 0.93, 0.16), rim * 0.36);
      colour = mix(colour, vec3(0.83, 0.86, 0.82), fringe * 0.12);

      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
    }
  `;

  function buildRenderer(baseTexture, helmetTexture) {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(1);

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const simulation = new THREE.ShaderMaterial({
      uniforms: {
        uPrevious: { value: null },
        uPointer: { value: pointer.clone() },
        uPreviousPointer: { value: previousPointer.clone() },
        uVelocity: { value: velocity.clone() },
        uTexel: { value: new THREE.Vector2(1 / 256, 1 / 384) },
        uAspect: { value: 1 },
        uDelta: { value: 0.016 },
        uTime: { value: 0 },
        uPainting: { value: 0 },
      },
      vertexShader,
      fragmentShader: simulationShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });

    const display = new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: baseTexture },
        uHelmet: { value: helmetTexture },
        uMask: { value: null },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uBaseSize: { value: new THREE.Vector2(baseTexture.image.width, baseTexture.image.height) },
        uMaskTexel: { value: new THREE.Vector2(1 / 256, 1 / 384) },
        uHelmetCenter: { value: new THREE.Vector2(0.5, 0.27) },
        uHelmetScale: { value: new THREE.Vector2(0.88, 0.74) },
        uTime: { value: 0 },
      },
      vertexShader,
      fragmentShader: displayShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });

    const simulationScene = new THREE.Scene();
    simulationScene.add(new THREE.Mesh(geometry, simulation));
    const displayScene = new THREE.Scene();
    displayScene.add(new THREE.Mesh(geometry, display));

    const targets = [0, 1].map(() => new THREE.WebGLRenderTarget(256, 384, {
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    }));

    targets.forEach(target => {
      renderer.setRenderTarget(target);
      renderer.clear(true, true, true);
    });
    renderer.setRenderTarget(null);

    let readIndex = 0;
    let targetWidth = 256;
    let targetHeight = 384;

    function resize() {
      const rect = frame.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
      renderer.setPixelRatio(dpr);
      renderer.setSize(rect.width, rect.height, false);
      const aspect = rect.width / rect.height;
      targetWidth = Math.max(192, Math.min(720, Math.round(rect.width * dpr * 0.68)));
      targetHeight = Math.max(256, Math.round(targetWidth / aspect));
      targets.forEach(target => target.setSize(targetWidth, targetHeight));
      targets.forEach(target => {
        renderer.setRenderTarget(target);
        renderer.clear(true, true, true);
      });
      renderer.setRenderTarget(null);
      readIndex = 0;
      simulation.uniforms.uTexel.value.set(1 / targetWidth, 1 / targetHeight);
      simulation.uniforms.uAspect.value = aspect;
      display.uniforms.uResolution.value.set(rect.width * dpr, rect.height * dpr);
      display.uniforms.uMaskTexel.value.set(1 / targetWidth, 1 / targetHeight);
      wake();
    }

    function renderMask(delta, elapsed, painting) {
      const writeIndex = 1 - readIndex;
      simulation.uniforms.uPrevious.value = targets[readIndex].texture;
      simulation.uniforms.uPointer.value.copy(pointer);
      simulation.uniforms.uPreviousPointer.value.copy(previousPointer);
      simulation.uniforms.uVelocity.value.copy(velocity);
      simulation.uniforms.uDelta.value = delta;
      simulation.uniforms.uTime.value = elapsed;
      simulation.uniforms.uPainting.value = painting ? 1 : 0;
      renderer.setRenderTarget(targets[writeIndex]);
      renderer.render(simulationScene, camera);
      renderer.setRenderTarget(null);
      readIndex = writeIndex;
      display.uniforms.uMask.value = targets[readIndex].texture;
    }

    function renderFrame(delta, elapsed, painting) {
      renderMask(delta, elapsed, painting);
      display.uniforms.uTime.value = elapsed;
      renderer.render(displayScene, camera);
    }

    return {
      renderer,
      simulation,
      display,
      resize,
      renderFrame,
      dispose() {
        geometry.dispose();
        simulation.dispose();
        display.dispose();
        targets.forEach(target => target.dispose());
        renderer.dispose();
      },
    };
  }

  let engine = null;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function setPointerFromEvent(event, snap = false) {
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const y = 1 - clamp((event.clientY - rect.top) / rect.height, 0, 1);
    targetPointer.set(x, y);
    if (snap) {
      pointer.copy(targetPointer);
      previousPointer.copy(targetPointer);
    }
    state.pointerType = event.pointerType || 'mouse';
    state.lastMove = performance.now();
    state.fadeUntil = state.lastMove + 2400;
    wake();
  }

  function onPointerEnter(event) {
    if (event.pointerType === 'touch') return;
    state.demoDone = true;
    state.inside = true;
    setPointerFromEvent(event, true);
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch' && !state.pointerDown) return;
    state.demoDone = true;
    state.inside = true;
    setPointerFromEvent(event, false);
  }

  function onPointerDown(event) {
    state.pointerDown = true;
    state.inside = true;
    state.demoDone = true;
    setPointerFromEvent(event, true);
    if (event.pointerType === 'touch') {
      try { visual.setPointerCapture(event.pointerId); } catch (_) { /* optional */ }
    }
  }

  function onPointerUp(event) {
    state.pointerDown = false;
    if (event.pointerType === 'touch') onPointerLeave();
  }

  function onPointerLeave() {
    state.inside = false;
    state.fadeUntil = performance.now() + 2400;
    wake();
  }

  function wake() {
    if (!state.ready || !state.visible || state.raf) return;
    state.raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    state.raf = 0;
    if (!state.ready || !state.visible) return;

    const delta = Math.min(0.05, Math.max(0.001, (now - (state.lastFrame || now - 16.67)) / 1000));
    state.lastFrame = now;
    const elapsed = now / 1000;

    let demoPainting = false;
    if (!state.demoDone && state.demoStart && now >= state.demoStart) {
      const progress = (now - state.demoStart) / 1050;
      if (progress < 1) {
        demoPainting = true;
        previousPointer.copy(pointer);
        targetPointer.set(-0.06 + progress * 1.12, 0.76 + Math.sin(progress * Math.PI * 2) * 0.009);
        pointer.copy(targetPointer);
      } else {
        state.demoDone = true;
        state.fadeUntil = now + 2300;
      }
    }

    const oldX = pointer.x;
    const oldY = pointer.y;
    if (!demoPainting) {
      previousPointer.set(oldX, oldY);
      const easing = 1 - Math.exp(-delta * 24);
      pointer.lerp(targetPointer, easing);
    }
    velocity.set((pointer.x - previousPointer.x) / Math.max(delta, 0.008),
                 (pointer.y - previousPointer.y) / Math.max(delta, 0.008));
    const speed = velocity.length();
    if (speed > 3.5) velocity.multiplyScalar(3.5 / speed);

    const pointerRecentlyMoved = now - state.lastMove < 140;
    const painting = demoPainting || ((state.inside && pointerRecentlyMoved) || state.pointerDown);
    engine.renderFrame(delta, elapsed, painting);

    if (!frame.classList.contains('gl-ready')) frame.classList.add('gl-ready');
    if (painting || pointerRecentlyMoved || now < state.fadeUntil || !state.demoDone) {
      frame.classList.add('gl-live');
      wake();
    } else {
      frame.classList.remove('gl-live');
    }
  }

  async function start() {
    try {
      const baseUrl = photo.currentSrc || photo.src;
      const [baseTexture, helmetTexture] = await Promise.all([
        loadTexture(baseUrl),
        loadTexture(revealUrl),
      ]);
      [baseTexture, helmetTexture].forEach(texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
      });

      engine = buildRenderer(baseTexture, helmetTexture);
      state.ready = true;
      engine.resize();
      frame.classList.add('gl-ready');
      bindEvents();
      state.demoStart = performance.now() + 700;
      wake();
    } catch (error) {
      frame.classList.remove('gl-ready', 'gl-live');
      if (window.console) console.warn('Three.js helmet reveal unavailable; using the static portrait.', error);
    }
  }

  function bindEvents() {
    visual.addEventListener('pointerenter', onPointerEnter, { passive: true });
    visual.addEventListener('pointermove', onPointerMove, { passive: true });
    visual.addEventListener('pointerdown', onPointerDown, { passive: true });
    visual.addEventListener('pointerup', onPointerUp, { passive: true });
    visual.addEventListener('pointerleave', onPointerLeave, { passive: true });
    visual.addEventListener('pointercancel', onPointerLeave, { passive: true });

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => engine && engine.resize()).observe(frame);
    } else {
      window.addEventListener('resize', () => engine && engine.resize(), { passive: true });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        state.visible = entries[0].isIntersecting;
        if (state.visible) wake();
        else {
          if (state.raf) cancelAnimationFrame(state.raf);
          state.raf = 0;
          frame.classList.remove('gl-live');
        }
      }, { threshold: 0.05 }).observe(frame);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else wake();
    });

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      state.ready = false;
      frame.classList.remove('gl-ready', 'gl-live');
    });
  }

  if (photo.complete && photo.naturalWidth) start();
  else photo.addEventListener('load', start, { once: true });

  window.addEventListener('pagehide', () => {
    if (state.raf) cancelAnimationFrame(state.raf);
    if (engine) engine.dispose();
  }, { once: true });
})();