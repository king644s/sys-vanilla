// WebGL scenes (three.js, loaded lazily the first time one is needed):
//   • ProductOrbit — the small rotating fixture model on each category card
//   • KelvinOrb    — the glowing colour-temperature orb on the Smart Lights page

import { getKelvinHexColor, lightingStore } from '../store.js';
import { registerComponent } from '../ui.js';

let threePromise;
const loadThree = () => (threePromise ??= import('/vendor/three.module.min.js'));

/* ═══════════════════════ ProductOrbit ═══════════════════════ */

function createProxyModel(THREE, shape, matteDarkMaterial, brassMaterial, glassEmissiveMat) {
  const objectGroup = new THREE.Group();
  const add = (geo, mat, setup) => {
    const mesh = new THREE.Mesh(geo, mat);
    setup?.(mesh);
    objectGroup.add(mesh);
    return mesh;
  };

  if (shape === 'spotlight') {
    add(new THREE.CylinderGeometry(0.25, 0.25, 0.6, 32), matteDarkMaterial, (m) => (m.rotation.x = Math.PI / 4));
    add(new THREE.TorusGeometry(0.35, 0.03, 16, 48, Math.PI), brassMaterial, (m) => (m.position.y = 0.05));
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16), matteDarkMaterial, (m) => (m.position.y = 0.4));
  } else if (shape === 'track') {
    add(new THREE.BoxGeometry(0.5, 0.06, 0.1, 8), matteDarkMaterial, (m) => (m.position.y = 0.45));
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 16), brassMaterial, (m) => (m.position.y = 0.35));
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 32), matteDarkMaterial, (m) => {
      m.position.y = 0.1;
      m.rotation.z = Math.PI / 6;
    });
    add(new THREE.CylinderGeometry(0.165, 0.165, 0.06, 32), brassMaterial, (m) => {
      m.position.set(-0.1, -0.07, 0);
      m.rotation.z = Math.PI / 6;
    });
  } else if (shape === 'linear') {
    add(new THREE.BoxGeometry(0.8, 0.12, 0.12), matteDarkMaterial);
    add(new THREE.BoxGeometry(0.78, 0.02, 0.124), glassEmissiveMat, (m) => (m.position.y = -0.052));
    const cableL = add(new THREE.CylinderGeometry(0.005, 0.005, 0.4, 8), brassMaterial, (m) => m.position.set(-0.35, 0.25, 0));
    const cableR = cableL.clone();
    cableR.position.x = 0.35;
    objectGroup.add(cableR);
  } else if (shape === 'deep') {
    add(new THREE.CylinderGeometry(0.32, 0.32, 0.45, 32), matteDarkMaterial);
    add(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 32), brassMaterial, (m) => (m.position.y = -0.21));
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), glassEmissiveMat, (m) => (m.position.y = 0.1));
  } else if (shape === 'zoom') {
    add(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 32), matteDarkMaterial, (m) => (m.position.y = 0.1));
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 32), brassMaterial, (m) => (m.position.y = -0.15));
    add(new THREE.SphereGeometry(0.08, 16, 16), matteDarkMaterial, (m) => (m.position.y = 0.32));
  } else {
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.8, 32), matteDarkMaterial);
    add(new THREE.CylinderGeometry(0.122, 0.122, 0.1, 32), brassMaterial, (m) => (m.position.y = 0.25));
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 32), glassEmissiveMat, (m) => (m.position.y = 0.34));
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 32), matteDarkMaterial, (m) => (m.position.y = 0.4));
  }

  return objectGroup;
}

function centerAndFrameObject(THREE, objectGroup, camera) {
  const boundingBox = new THREE.Box3().setFromObject(objectGroup);
  const center = boundingBox.getCenter(new THREE.Vector3());
  objectGroup.position.sub(center);

  const fittedBox = new THREE.Box3().setFromObject(objectGroup);
  const fittedSphere = fittedBox.getBoundingSphere(new THREE.Sphere());
  const fitOffset = 1.2;
  const fovRad = (camera.fov * Math.PI) / 180;
  const cameraDistance = Math.max((fittedSphere.radius * fitOffset) / Math.tan(fovRad / 2), 1.5);

  camera.position.set(0, 0, cameraDistance);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  return objectGroup.position.clone();
}

function initProductOrbit(THREE, container, { shape, accentColor = '#C9A96E', isHovered }) {
  container.replaceChildren();

  let animationFrameId = 0;
  const getSize = () => ({ width: container.clientWidth || 300, height: container.clientHeight || 240 });
  const { width, height } = getSize();

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 10);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x737680, 1.8));

  const dirLight = new THREE.DirectionalLight(0xf5f0e8, 2.5);
  dirLight.position.set(2, 2, 2);
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xe8c98a, 1.5);
  fillLight.position.set(-2.5, 1, -1.5);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(new THREE.Color(accentColor), 3.0, 5);
  rimLight.position.set(-2, -1.5, 1);
  scene.add(rimLight);

  const matteDarkMaterial = new THREE.MeshStandardMaterial({ color: 0x4e515c, roughness: 0.3, metalness: 0.85 });
  const brassMaterial = new THREE.MeshStandardMaterial({ color: 0xc9a96e, roughness: 0.15, metalness: 0.95 });
  const glassEmissiveMat = new THREE.MeshBasicMaterial({ color: 0xfffdf0 });

  const objectGroup = createProxyModel(THREE, shape, matteDarkMaterial, brassMaterial, glassEmissiveMat);
  scene.add(objectGroup);
  const basePosition = centerAndFrameObject(THREE, objectGroup, camera);

  let currentRotationY = 0;
  let time = 0;

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    time += 0.01;

    const hovered = isHovered();
    const targetRotationY = hovered ? Math.PI / 5 + Math.sin(time) * 0.06 : Math.sin(time * 0.5) * 0.12;

    if (hovered) {
      dirLight.position.x = 2 + Math.cos(time * 2) * 0.8;
      dirLight.intensity = 3.5;
    } else {
      dirLight.position.set(2, 2, 2);
      dirLight.intensity = 2.5;
    }

    currentRotationY += (targetRotationY - currentRotationY) * 0.12;
    objectGroup.rotation.y = currentRotationY;
    objectGroup.position.y = basePosition.y + Math.sin(time * 1.5) * 0.02;

    renderer.render(scene, camera);
  };
  animate();

  const handleResize = () => {
    const { width: w, height: h } = getSize();
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  handleResize();

  return () => {
    cancelAnimationFrame(animationFrameId);
    resizeObserver.disconnect();
    matteDarkMaterial.dispose();
    brassMaterial.dispose();
    glassEmissiveMat.dispose();
    objectGroup.traverse((child) => {
      if (child.isMesh) child.geometry.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    container.replaceChildren();
  };
}

registerComponent('product-orbit', (container) => {
  const host = container.closest('[data-orbit-host]');
  let hovered = false;
  const enter = () => (hovered = true);
  const leave = () => (hovered = false);
  host?.addEventListener('mouseenter', enter);
  host?.addEventListener('mouseleave', leave);

  let disposed = false;
  let teardown = () => {};
  loadThree().then((THREE) => {
    if (disposed) return;
    teardown = initProductOrbit(THREE, container, { shape: container.dataset.shape, isHovered: () => hovered });
  });

  return () => {
    disposed = true;
    host?.removeEventListener('mouseenter', enter);
    host?.removeEventListener('mouseleave', leave);
    teardown();
  };
});

/* ═══════════════════════ KelvinOrb ═══════════════════════ */

export function kelvinOrb() {
  const hex = getKelvinHexColor(lightingStore.get().kelvin);
  return `
    <div data-component="kelvin-orb"
      class="relative w-full h-full min-h-[420px] max-w-[560px] max-h-[560px] flex items-center justify-center rounded-xl bg-[#09080F] border border-[#201F33]/60 shadow-2xl transition-all duration-500 overflow-hidden"
      style="box-shadow: 0 0 100px 15px ${hex}38, inset 0 0 60px ${hex}22">
      <!-- 3D WebGL Area -->
      <div id="kelvin-webgl-orb" data-orb-canvas class="w-full h-full min-h-[400px] max-w-[560px] max-h-[560px] rounded-sm bg-transparent"></div>

      <!-- Decorative Aura Overlay -->
      <div data-orb-aura class="absolute -inset-10 pointer-events-none rounded-full blur-3xl opacity-40 transform scale-90 transition-all duration-500"
        style="background-color:${hex};box-shadow:0 0 200px 50px ${hex}44"></div>
    </div>`;
}

function initKelvinOrb(THREE, shell) {
  const container = shell.querySelector('[data-orb-canvas]');
  const aura = shell.querySelector('[data-orb-aura]');
  container.replaceChildren();

  // Map the Kelvin scale to a colour: warm (3000K) → neutral (4000K) → cool (6000K).
  const getKelvinColor = (temp) => {
    const color = new THREE.Color();
    if (temp <= 4000) {
      const ratio = Math.max(0, Math.min(1, (temp - 3000) / (4000 - 3000)));
      color.lerpColors(new THREE.Color('#FFF9D8'), new THREE.Color('#F9F7F8'), ratio);
    } else {
      const ratio = Math.max(0, Math.min(1, (temp - 4000) / (6000 - 4000)));
      color.lerpColors(new THREE.Color('#F9F7F8'), new THREE.Color('#F4FDFF'), ratio);
    }
    return color;
  };

  const getSize = () => ({ width: container.clientWidth || 500, height: container.clientHeight || 500 });
  const { width, height } = getSize();

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10);
  camera.position.z = 3.0;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });
  container.appendChild(renderer.domElement);

  const initialColor = getKelvinColor(lightingStore.get().kelvin);

  // Glowing core sphere
  const sphereGeo = new THREE.SphereGeometry(0.35, 64, 64);
  const orbMat = new THREE.MeshBasicMaterial({ color: initialColor, transparent: true, opacity: 0.95 });
  const orb = new THREE.Mesh(sphereGeo, orbMat);
  scene.add(orb);

  // Outer glow shell (additive blending)
  const glowGeo = new THREE.SphereGeometry(0.48, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({
    color: initialColor,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  scene.add(glow);

  const pointLight = new THREE.PointLight(initialColor, 4.5, 10);
  pointLight.position.set(0, 0, 0);
  scene.add(pointLight);

  // Three outer concentric rings (different geometries, axes, speeds)
  const ringsGroup = new THREE.Group();
  const makeRing = (inner, outer, opacity, setup) => {
    const geo = new THREE.RingGeometry(inner, outer, 64);
    const mat = new THREE.MeshBasicMaterial({ color: initialColor.clone(), side: THREE.DoubleSide, transparent: true, opacity });
    const mesh = new THREE.Mesh(geo, mat);
    setup(mesh);
    ringsGroup.add(mesh);
    return { geo, mat, mesh };
  };
  const ring1 = makeRing(0.6, 0.61, 0.55, (m) => (m.rotation.x = Math.PI / 4));
  const ring2 = makeRing(0.8, 0.815, 0.75, (m) => (m.rotation.y = -Math.PI / 6));
  const ring3 = makeRing(1.05, 1.058, 0.35, (m) => {
    m.rotation.x = -Math.PI / 3;
    m.rotation.y = Math.PI / 8;
  });
  scene.add(ringsGroup);
  const rings = [ring1, ring2, ring3];

  const applyColor = ({ kelvin }) => {
    const color = getKelvinColor(kelvin);
    orbMat.color.copy(color);
    glowMat.color.copy(color);
    pointLight.color.copy(color);
    rings.forEach((r) => r.mat.color.copy(color));

    const hex = `#${color.getHexString()}`;
    shell.style.boxShadow = `0 0 100px 15px ${hex}38, inset 0 0 60px ${hex}22`;
    aura.style.backgroundColor = hex;
    aura.style.boxShadow = `0 0 200px 50px ${hex}44`;
  };
  applyColor(lightingStore.get());
  const unsubscribe = lightingStore.subscribe(applyColor);

  let animationFrameId;
  let time = 0;
  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    time += 0.01;

    pointLight.intensity = Math.sin(time * 1.5) * 1.25 + 4.25; // pulse
    const glowScale = 1.0 + Math.sin(time * 3.0) * 0.03;
    glow.scale.set(glowScale, glowScale, glowScale);

    ring1.mesh.rotation.z = time * 0.2;
    ring2.mesh.rotation.z = -time * 0.4;
    ring3.mesh.rotation.z = time * 0.08;

    ringsGroup.rotation.x = Math.sin(time * 0.3) * 0.15;
    ringsGroup.rotation.y = Math.cos(time * 0.4) * 0.15;

    orb.position.y = Math.sin(time * 0.8) * 0.04;
    glow.position.y = orb.position.y;

    renderer.render(scene, camera);
  };
  animate();

  const handleResize = () => {
    const { width: w, height: h } = getSize();
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  handleResize();

  return () => {
    unsubscribe();
    cancelAnimationFrame(animationFrameId);
    resizeObserver.disconnect();
    rings.forEach((r) => {
      r.geo.dispose();
      r.mat.dispose();
    });
    sphereGeo.dispose();
    orbMat.dispose();
    glowGeo.dispose();
    glowMat.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    container.replaceChildren();
  };
}

registerComponent('kelvin-orb', (shell) => {
  let disposed = false;
  let teardown = () => {};
  loadThree().then((THREE) => {
    if (disposed) return;
    teardown = initKelvinOrb(THREE, shell);
  });
  return () => {
    disposed = true;
    teardown();
  };
});
