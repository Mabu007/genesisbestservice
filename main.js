import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));
document.querySelector('#year').textContent = new Date().getFullYear();

const canvas = document.querySelector('#water-scene');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canvas && !reducedMotion) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / canvas.clientHeight, .1, 100);
    camera.position.set(0, 0, 7.2);

    const group = new THREE.Group();
    scene.add(group);

    // A sculptural droplet built from a deformed, high-resolution sphere.
    const geometry = new THREE.SphereGeometry(1.42, 96, 72);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const wave = Math.sin(y * 3.1 + x * 2.2) * .035 + Math.cos(z * 4.0 - y * 1.4) * .025;
      const taper = y > .35 ? 1 - (y - .35) * .22 : 1;
      const r = 1 + wave;
      pos.setXYZ(i, x * r * taper, y * (y > .2 ? 1.13 : .93), z * r * taper);
    }
    geometry.computeVertexNormals();
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x35c9d9, metalness: .22, roughness: .12, transmission: .22,
      thickness: 1.6, clearcoat: 1, clearcoatRoughness: .08,
      iridescence: .42, iridescenceIOR: 1.25, iridescenceThicknessRange: [100, 420]
    });
    const drop = new THREE.Mesh(geometry, material);
    group.add(drop);

    const haloGeo = new THREE.TorusGeometry(1.85, .008, 8, 180);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x55e7eb, transparent: true, opacity: .48 });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = 1.18;
    halo.rotation.y = -.28;
    group.add(halo);
    const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.12, .004, 6, 180), new THREE.MeshBasicMaterial({ color: 0x3ba9c0, transparent: true, opacity: .36 }));
    halo2.rotation.x = 1.43; halo2.rotation.y = .55; group.add(halo2);

    const pointLight = new THREE.PointLight(0x91ffff, 95, 12);
    pointLight.position.set(-2.8, 2.6, 3.2); scene.add(pointLight);
    const blueLight = new THREE.PointLight(0x1b83e0, 65, 10);
    blueLight.position.set(2.8, -1.8, 2); scene.add(blueLight);
    scene.add(new THREE.AmbientLight(0x8bdce8, 1.4));

    // Tiny glints create a sense of depth without a heavy particle simulation.
    const glintGeometry = new THREE.BufferGeometry();
    const glints = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2, r = 2.0 + Math.random() * .9;
      glints[i * 3] = Math.cos(a) * r;
      glints[i * 3 + 1] = (Math.random() - .5) * 3.8;
      glints[i * 3 + 2] = (Math.random() - .5) * 1.3;
    }
    glintGeometry.setAttribute('position', new THREE.BufferAttribute(glints, 3));
    const glintPoints = new THREE.Points(glintGeometry, new THREE.PointsMaterial({ color: 0x8bfaff, size: .025, transparent: true, opacity: .8 }));
    group.add(glintPoints);

    const clock = new THREE.Clock();
    let frame = 0;
    const render = () => {
      if (document.hidden) { requestAnimationFrame(render); return; }
      const t = clock.getElapsedTime();
      group.rotation.y = Math.sin(t * .22) * .2;
      group.rotation.x = Math.sin(t * .31) * .07;
      drop.rotation.y = t * .12;
      halo.rotation.z = t * .11;
      halo2.rotation.z = -t * .075;
      drop.scale.setScalar(1 + Math.sin(t * .8) * .018);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !frame) render(); });
  } catch (error) {
    console.warn('3D scene unavailable; using the visual fallback.', error);
    canvas.style.display = 'none';
  }
} else if (canvas) {
  canvas.style.display = 'none';
}
