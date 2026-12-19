import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { KVART_PATHS } from '../../data/content';

/**
 * Evaluates the outer cup radius r(y) along the ceramic profile so 3D lettering hugs the curve cleanly.
 */
function createOuterWallSpline() {
  return new THREE.SplineCurve([
    new THREE.Vector2(0.56, -0.62),
    new THREE.Vector2(0.69, -0.48),
    new THREE.Vector2(0.84, -0.25),
    new THREE.Vector2(0.94, 0.02),
    new THREE.Vector2(0.99, 0.3),
    new THREE.Vector2(1.01, 0.58),
    new THREE.Vector2(1.015, 0.78),
  ]);
}

function sampleWallRadiusAtY(points, targetY) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if ((targetY >= a.y && targetY <= b.y) || (targetY <= a.y && targetY >= b.y)) {
      const span = b.y - a.y || 1;
      const t = (targetY - a.y) / span;
      return a.x + (b.x - a.x) * t;
    }
  }
  return targetY < points[0].y ? points[0].x : points[points.length - 1].x;
}

/**
 * Builds curved 3D KVART lettering wrapped around the front-left ceramic wall using SVGLoader.
 * Uses pure geometry (zero 2D canvas textures) so rendering is unaffected by browser canvas blockers.
 */
function createCurvedKvartLogoMesh(wallPoints) {
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 812 223">${KVART_PATHS.map(
    (p) => `<path d="${p.d}" fill="#1d110a" fill-rule="evenodd"/>`
  ).join('')}</svg>`;

  const loader = new SVGLoader();
  const parsed = loader.parse(svgMarkup);

  const geometries = [];
  parsed.paths.forEach((svgPath) => {
    const shapes = SVGLoader.createShapes(svgPath);
    shapes.forEach((shape) => {
      const geo = new THREE.ShapeGeometry(shape, 10);
      geometries.push(geo);
    });
  });

  // Merge all letter geometries into a single BufferGeometry and project onto cup surface
  const logoGroup = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: '#1f1109',
    roughness: 0.4,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const svgWidth = 812;
  const svgHeight = 223;
  const arcAngle = 1.18; // ~68 degrees wrap across front face
  const logoHeight = 0.34;
  const centerY = -0.03;
  const centerAngle = -0.32; // Slightly front-left when handle is on +X

  geometries.forEach((geo) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const sx = pos.getX(i);
      const sy = pos.getY(i);

      // SVG y runs top-to-bottom (0..223), invert for 3D Y
      const u = sx / svgWidth - 0.5;
      const v = 0.5 - sy / svgHeight;

      const worldY = centerY + v * logoHeight;
      const theta = centerAngle + u * arcAngle;
      const r = sampleWallRadiusAtY(wallPoints, worldY) + 0.009;

      pos.setXYZ(i, r * Math.sin(theta), worldY, r * Math.cos(theta));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    logoGroup.add(new THREE.Mesh(geo, material));
  });

  return { logoGroup, geometries, material };
}

/**
 * Pure GPU GLSL ShaderMaterial for espresso crema & tulip latte-art heart (no CanvasTexture).
 */
function createCoffeeShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLightDir: { value: new THREE.Vector3(0.45, 0.75, 0.48).normalize() },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      uniform vec3 uLightDir;

      // Exact Euclidean SDF for a smooth rounded heart (top lobes at +y, tip at y=0)
      float sdHeart(vec2 p) {
        p.x = abs(p.x);
        if (p.y + p.x > 1.0) {
          return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - 0.35355339;
        }
        vec2 d1 = p - vec2(0.0, 1.0);
        vec2 d2 = p - 0.5 * max(p.x + p.y, 0.0);
        return sqrt(min(dot(d1, d1), dot(d2, d2))) * sign(p.x - p.y);
      }

      float heartLayer(vec2 p, vec2 center, float scale) {
        vec2 q = (p - center) / scale + vec2(0.0, 0.46);
        float d = sdHeart(q) * scale;
        return smoothstep(0.016, -0.016, d);
      }

      void main() {
        // After rotateX(-PI/2): vUv.y=1 is back (-Z, top on screen), vUv.y=0 is front (+Z, bottom on screen)
        vec2 p = vec2((vUv.x - 0.5) * 2.0, (vUv.y - 0.5) * 2.0);
        float r = length(p);

        // Rich roasted crema gradient
        vec3 centerCrema = vec3(0.64, 0.35, 0.16);
        vec3 midCrema    = vec3(0.49, 0.24, 0.10);
        vec3 rimCrema    = vec3(0.22, 0.09, 0.04);

        vec3 col = mix(centerCrema, midCrema, smoothstep(0.05, 0.65, r));
        col = mix(col, rimCrema, smoothstep(0.70, 0.99, r));

        // Concentric tulip heart rings with lobes up and pointed tip toward front rim
        vec3 foam = vec3(0.96, 0.91, 0.84);
        float h1 = heartLayer(p, vec2(0.0, -0.02), 0.78);
        float h2 = heartLayer(p, vec2(0.0,  0.03), 0.61);
        float h3 = heartLayer(p, vec2(0.0,  0.07), 0.47);
        float h4 = heartLayer(p, vec2(0.0,  0.11), 0.33);
        float h5 = heartLayer(p, vec2(0.0,  0.14), 0.21);

        // Fine vertical pour line extending downward toward front rim
        float stemMask = smoothstep(0.020, 0.006, abs(p.x)) *
                         smoothstep(-0.74, -0.66, p.y) *
                         smoothstep(-0.18, -0.26, p.y);

        float latteMask = clamp(h1 - h2 + h3 - h4 + h5 + stemMask, 0.0, 1.0);
        col = mix(col, foam, latteMask * 0.94);

        float diff = max(dot(normalize(vNormal), uLightDir), 0.0);
        col *= (0.74 + 0.36 * diff);
        col *= smoothstep(1.02, 0.86, r) * 0.25 + 0.75;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Pure GPU GLSL ShaderMaterial for soft rising volumetric coffee steam (no CanvasTexture).
 */
function createSteamShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: 0 },
      uOpacity: { value: 0.26 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSeed;
      uniform float uOpacity;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float y = vUv.y;
        float sway = sin(y * 4.5 - uTime * 1.1 + uSeed * 3.1) * 0.11 * y;
        float x = (vUv.x - 0.5) - sway;

        float widthMask = exp(-x * x * 16.0);
        float heightMask = smoothstep(0.0, 0.22, y) * smoothstep(1.0, 0.28, y);

        float n = fbm(vec2(x * 3.5 + uSeed * 2.0, y * 2.6 - uTime * 0.45));
        float wisp = smoothstep(0.28, 0.78, n);

        float alpha = widthMask * heightMask * wisp * uOpacity;
        gl_FragColor = vec4(0.96, 0.90, 0.84, alpha);
      }
    `,
  });
}

/**
 * Computes responsive target transforms for each section in the page.
 */
function computeCupTargets(scrollY, viewportW, viewportH) {
  const isMobile = viewportW <= 767;
  const getRect = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      top: rect.top + scrollY,
      height: rect.height,
    };
  };

  const hero = getRect('#top') || { top: 0, height: viewportH };
  const manifest = getRect('#manifest');
  const marquee = getRect('.marquee');
  const dan = getRect('.pin-spacer') || getRect('#dan');
  const meni = getRect('#meni');
  const zajednica = getRect('#zajednica');
  const svrati = getRect('#svrati');
  const footer = getRect('footer.footer');

  const keyframes = [
    {
      y: hero.top,
      posX: 0,
      posY: isMobile ? 0.0 : -0.02,
      scale: isMobile ? 0.54 : 0.84,
      rotX: 0.15,
      rotY: -0.14,
      rotZ: 0.05,
      saucer: 0,
    },
    {
      y: manifest ? manifest.top + manifest.height * 0.28 : hero.height * 1.15,
      posX: isMobile ? 0.34 : 1.68,
      posY: isMobile ? 1.06 : 0.02,
      scale: isMobile ? 0.44 : 0.82,
      rotX: 0.72,
      rotY: 0.12,
      rotZ: -0.06,
      saucer: 0,
    },
    {
      y: marquee ? marquee.top + marquee.height * 0.5 : hero.height * 2.2,
      posX: isMobile ? 0.35 : 1.45,
      posY: isMobile ? 0.85 : 0.06,
      scale: isMobile ? 0.44 : 0.78,
      rotX: 0.76,
      rotY: 0.45,
      rotZ: -0.03,
      saucer: 0,
    },
    {
      y: dan ? dan.top + Math.min(viewportH * 0.25, dan.height * 0.08) : hero.height * 2.8,
      posX: isMobile ? 0.0 : -1.68,
      posY: isMobile ? 0.62 : -0.02,
      scale: isMobile ? 0.46 : 0.78,
      rotX: 0.38,
      rotY: -0.28,
      rotZ: 0.05,
      saucer: 0,
    },
    {
      y: dan ? dan.top + dan.height * 0.88 : hero.height * 6.8,
      posX: isMobile ? 0.0 : -1.65,
      posY: isMobile ? 0.62 : -0.02,
      scale: isMobile ? 0.46 : 0.78,
      rotX: 0.42,
      rotY: 0.12,
      rotZ: -0.04,
      saucer: 0,
    },
    {
      y: meni ? meni.top + meni.height * 0.28 : hero.height * 8.2,
      posX: isMobile ? 0.34 : 1.88,
      posY: isMobile ? 1.12 : -0.06,
      scale: isMobile ? 0.42 : 0.74,
      rotX: 0.5,
      rotY: 1.18,
      rotZ: 0.06,
      saucer: 0,
    },
    {
      y: zajednica ? zajednica.top + zajednica.height * 0.45 : hero.height * 10.2,
      posX: isMobile ? 0.36 : 2.25,
      posY: isMobile ? 1.02 : 0.05,
      scale: isMobile ? 0.44 : 0.8,
      rotX: 0.38,
      rotY: -0.22,
      rotZ: -0.1,
      saucer: 0,
    },
    {
      y: svrati ? svrati.top + svrati.height * 0.25 : hero.height * 12.2,
      posX: isMobile ? 0.34 : 1.78,
      posY: isMobile ? 1.08 : -0.06,
      scale: isMobile ? 0.44 : 0.78,
      rotX: 0.34,
      rotY: -0.14,
      rotZ: 0.04,
      saucer: 0,
    },
    {
      y: footer ? footer.top - viewportH * 0.08 : hero.height * 13.4,
      posX: isMobile ? 0.08 : 0.0,
      posY: isMobile ? 0.26 : 0.24,
      scale: isMobile ? 0.48 : 0.76,
      rotX: 0.44,
      rotY: 1.0,
      rotZ: -0.03,
      saucer: 1,
    },
  ];

  if (scrollY <= keyframes[0].y) return keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (scrollY >= last.y) return last;

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (scrollY >= a.y && scrollY <= b.y) {
      const span = Math.max(1, b.y - a.y);
      const rawT = (scrollY - a.y) / span;
      const t = rawT * rawT * (3 - 2 * rawT);
      const lerp = (v0, v1) => v0 + (v1 - v0) * t;
      return {
        posX: lerp(a.posX, b.posX),
        posY: lerp(a.posY, b.posY),
        scale: lerp(a.scale, b.scale),
        rotX: lerp(a.rotX, b.rotX),
        rotY: lerp(a.rotY, b.rotY),
        rotZ: lerp(a.rotZ, b.rotZ),
        saucer: lerp(a.saucer, b.saucer),
      };
    }
  }
  return keyframes[0];
}

/**
 * Persistent fixed WebGL stage rendering the 3D ceramic KVART coffee cup, curved 3D logo,
 * shader-based latte art & steam, and footer saucer.
 */
export default function CupStage() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let frameId;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        32,
        window.innerWidth / window.innerHeight,
        0.1,
        50
      );
      camera.position.set(0, 0.22, 6.6);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      container.appendChild(renderer.domElement);

      // Warm espresso-bar lighting
      scene.add(new THREE.AmbientLight('#ffe8d6', 1.05));
      scene.add(new THREE.HemisphereLight('#fff4e8', '#5e2e18', 1.15));

      const keyLight = new THREE.DirectionalLight('#ffe2c0', 2.25);
      keyLight.position.set(3.2, 4.5, 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#e87c3e', 1.45);
      rimLight.position.set(-4.2, 2.0, -2.5);
      scene.add(rimLight);

      const bottomWarm = new THREE.PointLight('#c96a32', 0.9, 10);
      bottomWarm.position.set(0.6, -2.0, 2.4);
      scene.add(bottomWarm);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const cupGroup = new THREE.Group();
      rootGroup.add(cupGroup);

      // Warm cream porcelain material (shared across outer bowl, inner wall, rim, handle)
      const ceramicMat = new THREE.MeshPhysicalMaterial({
        color: '#f2e2d2',
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
      });

      // Stepped terracotta ceramic base ring
      const footPoints = [
        new THREE.Vector2(0.0, -0.82),
        new THREE.Vector2(0.47, -0.82),
        new THREE.Vector2(0.51, -0.78),
        new THREE.Vector2(0.57, -0.62),
        new THREE.Vector2(0.55, -0.61),
      ];
      const footGeo = new THREE.LatheGeometry(footPoints, 72);
      const footMat = new THREE.MeshStandardMaterial({
        color: '#8f4726',
        roughness: 0.44,
        metalness: 0.02,
      });
      cupGroup.add(new THREE.Mesh(footGeo, footMat));

      // Outer glazed ceramic wall
      const wallSpline = createOuterWallSpline();
      const wallPoints = wallSpline.getSpacedPoints(36);
      const outerGeo = new THREE.LatheGeometry(wallPoints, 72);
      cupGroup.add(new THREE.Mesh(outerGeo, ceramicMat));

      // Inner ceramic wall & rounded lip
      const innerPoints = [
        new THREE.Vector2(1.015, 0.78),
        new THREE.Vector2(0.985, 0.805),
        new THREE.Vector2(0.945, 0.785),
        new THREE.Vector2(0.935, 0.64),
        new THREE.Vector2(0.88, 0.28),
        new THREE.Vector2(0.72, -0.26),
        new THREE.Vector2(0.45, -0.62),
        new THREE.Vector2(0.0, -0.65),
      ];
      const innerGeo = new THREE.LatheGeometry(innerPoints, 72);
      cupGroup.add(new THREE.Mesh(innerGeo, ceramicMat));

      // Curved 3D KVART logo wrapped cleanly around front-left wall
      const {
        logoGroup,
        geometries: logoGeos,
        material: logoMat,
      } = createCurvedKvartLogoMesh(wallPoints);
      cupGroup.add(logoGroup);

      // Smooth organic rounded C-ear handle on +X matching reference silhouette
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.95, 0.29, 0),
        new THREE.Vector3(1.26, 0.34, 0),
        new THREE.Vector3(1.42, 0.03, 0),
        new THREE.Vector3(1.25, -0.25, 0),
        new THREE.Vector3(0.75, -0.35, 0),
      ]);
      const handleGeo = new THREE.TubeGeometry(handleCurve, 48, 0.1, 20, false);
      cupGroup.add(new THREE.Mesh(handleGeo, ceramicMat));

      // Coffee surface with procedural GLSL crema + tulip latte art
      const coffeeGeo = new THREE.CircleGeometry(0.935, 72);
      coffeeGeo.rotateX(-Math.PI / 2);
      const coffeeMat = createCoffeeShaderMaterial();
      const coffeeMesh = new THREE.Mesh(coffeeGeo, coffeeMat);
      coffeeMesh.position.y = 0.65;
      cupGroup.add(coffeeMesh);

      // Rising procedural GLSL steam plumes
      const steamGroup = new THREE.Group();
      steamGroup.position.y = 0.78;
      cupGroup.add(steamGroup);

      const steamMats = [];
      const steamGeo = new THREE.PlaneGeometry(1.1, 1.9);
      for (let i = 0; i < 3; i += 1) {
        const mat = createSteamShaderMaterial();
        mat.uniforms.uSeed.value = i * 1.7 + 0.5;
        mat.uniforms.uOpacity.value = i === 1 ? 0.28 : 0.2;
        const mesh = new THREE.Mesh(steamGeo, mat);
        mesh.position.set((i - 1) * 0.18, 0.85, (i - 1) * 0.05);
        mesh.rotation.y = (i - 1) * 0.3;
        steamGroup.add(mesh);
        steamMats.push(mat);
      }

      // Solid bright porcelain saucer (appears only in footer)
      const saucerPoints = [
        new THREE.Vector2(0.0, -0.94),
        new THREE.Vector2(0.62, -0.94),
        new THREE.Vector2(1.04, -0.88),
        new THREE.Vector2(1.38, -0.75),
        new THREE.Vector2(1.44, -0.7),
        new THREE.Vector2(1.4, -0.67),
        new THREE.Vector2(1.04, -0.79),
        new THREE.Vector2(0.58, -0.85),
        new THREE.Vector2(0.0, -0.86),
      ];
      const saucerGeo = new THREE.LatheGeometry(saucerPoints, 72);
      const saucerMat = new THREE.MeshPhysicalMaterial({
        color: '#f5e7d8',
        emissive: '#3a2215',
        emissiveIntensity: 0.14,
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.8,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide,
      });
      const saucerMesh = new THREE.Mesh(saucerGeo, saucerMat);
      saucerMesh.visible = false;
      cupGroup.add(saucerMesh);

      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const current = {
        posX: 0,
        posY: window.innerWidth <= 767 ? 0.0 : -0.02,
        scale: window.innerWidth <= 767 ? 0.54 : 0.84,
        rotX: 0.15,
        rotY: -0.14,
        rotZ: 0.05,
        saucer: 0,
      };

      const onPointerMove = (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const animate = () => {
        frameId = window.requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        const target = computeCupTargets(
          window.scrollY,
          window.innerWidth,
          window.innerHeight
        );

        const damp = 0.095;
        current.posX += (target.posX - current.posX) * damp;
        current.posY += (target.posY - current.posY) * damp;
        current.scale += (target.scale - current.scale) * damp;
        current.rotX += (target.rotX - current.rotX) * damp;
        current.rotY += (target.rotY - current.rotY) * damp;
        current.rotZ += (target.rotZ - current.rotZ) * damp;
        current.saucer += (target.saucer - current.saucer) * damp;

        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.03;
        const floatRot = reducedMotion ? 0 : Math.sin(elapsed * 0.8) * 0.02;

        rootGroup.position.set(current.posX, current.posY + floatY, 0);
        rootGroup.scale.setScalar(current.scale);

        cupGroup.rotation.set(
          current.rotX + pointer.y * 0.07,
          current.rotY + pointer.x * 0.12 + floatRot,
          current.rotZ - pointer.x * 0.03
        );

        const saucerProgress = THREE.MathUtils.clamp((current.saucer - 0.35) / 0.65, 0, 1);
        saucerMesh.visible = saucerProgress > 0.03;
        saucerMesh.position.y = (1 - saucerProgress) * -0.45;
        saucerMesh.scale.setScalar(0.25 + saucerProgress * 0.75);

        if (!reducedMotion) {
          steamMats.forEach((mat) => {
            mat.uniforms.uTime.value = elapsed;
          });
          steamGroup.rotation.set(-cupGroup.rotation.x * 0.85, 0, -cupGroup.rotation.z * 0.85);
        }

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        footGeo.dispose();
        footMat.dispose();
        outerGeo.dispose();
        innerGeo.dispose();
        ceramicMat.dispose();
        logoGeos.forEach((g) => g.dispose());
        logoMat.dispose();
        handleGeo.dispose();
        coffeeGeo.dispose();
        coffeeMat.dispose();
        steamGeo.dispose();
        steamMats.forEach((m) => m.dispose());
        saucerGeo.dispose();
        saucerMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return <div ref={containerRef} className="cup-stage" aria-hidden="true" />;
}
