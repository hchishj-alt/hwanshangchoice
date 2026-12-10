// 전시 설치물 3D 보기 — three.js 0.170.0 (MIT, assets/vendor/three)
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

export function start(box, onReady, onFail) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  box.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b090e);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .34;
  const cam = new THREE.PerspectiveCamera(42, 1, .05, 60); cam.position.set(-2.4, 1.6, 3.9);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.target.set(-.6, 1.0, 0); ctl.enableDamping = true; ctl.dampingFactor = .08;
  ctl.minDistance = 1.2; ctl.maxDistance = 5; ctl.minAzimuthAngle = -.55; ctl.maxAzimuthAngle = 2.0; ctl.maxPolarAngle = Math.PI * .495; ctl.enablePan = false; ctl.autoRotate = true; ctl.autoRotateSpeed = .5;
  renderer.domElement.addEventListener('pointerdown', () => { ctl.autoRotate = false; }, { passive: true });
  // 조명: 어두운 전시장 + 천장 스팟 + 바닥으로 새는 전구색 LED
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x2a231d, .42));   // 어둠이 뭉치지 않게 전체를 받쳐 주는 빛
  const sp = (x, y, z, i, tx, tz) => { const l = new THREE.SpotLight(0xfff1dd, i, 12, .7, .7, 1.6); l.position.set(x, y, z); l.target.position.set(tx, 0, tz); scene.add(l, l.target); };
  sp(-2.2, 3.0, 1.6, 9, -1.8, .3); sp(1.6, 3.0, -.2, 7, .6, -.2); sp(-1.6, 3.0, -1.2, 6, -1.6, -2.2); sp(.4, 3.0, 2.6, 5, 0, .4);
  const leaks = [], glow = (x, z, i, d) => { const l = new THREE.PointLight(0xffe2b0, i, d, 1.7); l.position.set(x, .09, z); scene.add(l); leaks.push(l); };
  glow(0, 0, 3.4, 2.4); glow(-1.85, 0, 2.6, 2.6); glow(-1.25, 0, 2.2, 2.4);
  const inner = new THREE.PointLight(0xffffff, 2.4, 2.2, 1.6); inner.position.set(.1, 1.9, -.1); scene.add(inner); leaks.push(inner);
  // 안에서 새어 나오는 빛(바닥 전구색·기둥 안 흰빛·빛 틈)을 켜고 끔
  const LEAK = /^(LED_|빛틈_|타공_)/, lmats = []; let leakOn = true;
  function leak(on) { leakOn = on; for (const l of leaks) { if (l.userData.i == null) l.userData.i = l.intensity; l.intensity = on ? l.userData.i : 0; } for (const m of lmats) m.emissiveIntensity = on ? m.userData.ei : 0; }

  new GLTFLoader().load('assets/model/hwansang_install.gltf.json', g => {
    g.scene.traverse(o => { if (!o.isMesh || !o.material) return; if (o.material.map) o.material.map.anisotropy = 8; const m = o.material; if (LEAK.test(m.name) && lmats.indexOf(m) < 0) { m.userData.ei = m.emissiveIntensity; lmats.push(m); } });
    scene.add(g.scene); leak(leakOn); if (onReady) onReady();
  }, undefined, e => { if (onFail) onFail(e); });

  const views = { all: [[-2.4, 1.6, 3.9], [-.6, 1.0, 0]], film: [[.3, 1.7, 3.2], [.05, 1.5, .5]], face: [[-3.4, 1.7, .7], [-.5, 1.35, 0]], door: [[2.7, 1.45, -1.3], [0, 1.2, 0]], enter: [[-1.3, 1.25, 4.95], [-.3, 1.15, 0]], table: [[-3.1, 2.1, 2.5], [-1.1, 1.0, 0]] };
  let fly = null;
  function go(k, dur) { const v = views[k]; if (!v) return; ctl.autoRotate = false; fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p1: new THREE.Vector3(...v[0]), t1: new THREE.Vector3(...v[1]), t: 0, d: dur || .9 }; }
  function jump(k) { const v = views[k]; if (!v) return; fly = null; cam.position.set(...v[0]); ctl.target.set(...v[1]); }
  const marks = [], pv = new THREE.Vector3();
  function mark(el, p) { marks.push({ el, p: new THREE.Vector3(...p) }); }
  function size() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 70 : 42; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(box); size();
  let on = true, last = performance.now();
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) { last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
  function loop(t) {
    if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (fly) { fly.t = Math.min(1, fly.t + dt / fly.d); const e = fly.t < .5 ? 4 * fly.t ** 3 : 1 - Math.pow(-2 * fly.t + 2, 3) / 2; cam.position.lerpVectors(fly.p0, fly.p1, e); ctl.target.lerpVectors(fly.t0, fly.t1, e); if (fly.t >= 1) fly = null; }
    ctl.update(dt); renderer.render(scene, cam);
    if (marks.length) { const w = box.clientWidth, h = box.clientHeight; for (const m of marks) { pv.copy(m.p).project(cam); const ok = pv.z < 1; m.el.style.visibility = ok ? '' : 'hidden'; if (ok) m.el.style.transform = `translate(${((pv.x + 1) / 2 * w).toFixed(1)}px,${((1 - pv.y) / 2 * h).toFixed(1)}px)`; } } requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return { go, jump, mark, leak };
}
