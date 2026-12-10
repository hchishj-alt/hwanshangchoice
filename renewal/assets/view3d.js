// 전시 설치물 3D 보기 — three.js 0.170.0 (MIT, assets/vendor/three)
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

export function start(box, onReady, onFail) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  box.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x121016);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
  const cam = new THREE.PerspectiveCamera(42, 1, .05, 60); cam.position.set(-2.4, 1.6, 3.9);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.target.set(-.6, 1.0, 0); ctl.enableDamping = true; ctl.dampingFactor = .08;
  ctl.minDistance = 1.2; ctl.maxDistance = 5; ctl.minAzimuthAngle = -.55; ctl.maxAzimuthAngle = 2.0; ctl.maxPolarAngle = Math.PI * .495; ctl.enablePan = false; ctl.autoRotate = true; ctl.autoRotateSpeed = .5;
  renderer.domElement.addEventListener('pointerdown', () => { ctl.autoRotate = false; }, { passive: true });
  // 조명: 어두운 전시장 + 천장 스팟 + 바닥으로 새는 전구색 LED
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x3a322c, .5));   // 어둠이 뭉치지 않게 전체를 받쳐 주는 빛
  const sp = (x, y, z, i, tx, tz) => { const l = new THREE.SpotLight(0xfff1dd, i, 12, .7, .7, 1.6); l.position.set(x, y, z); l.target.position.set(tx, 0, tz); scene.add(l, l.target); };
  sp(-2.2, 3.0, 1.6, 6, -1.8, .3); sp(1.6, 3.0, -.2, 5, .6, -.2); sp(-1.6, 3.0, -1.2, 5, -1.6, -2.2); sp(.4, 3.0, 2.6, 3, 0, .4);
  { const d = new THREE.DirectionalLight(0xfff6ea, .55); d.position.set(-2.5, 3, 4); scene.add(d); const d2 = new THREE.DirectionalLight(0xeef0ff, .35); d2.position.set(3, 2.5, -2); scene.add(d2); }   // 검은 패널 면이 뭉치지 않게 앞·뒤에서 받쳐 주는 빛
  const leaks = { table: [], door: [] }, glow = (x, z, i, d) => { const l = new THREE.PointLight(0xffe2b0, i, d, 1.7); l.position.set(x, .09, z); l.userData.i = i; scene.add(l); leaks[x < -.6 ? 'table' : 'door'].push(l); };
  glow(0, 0, 3.4, 2.4); glow(-1.85, 0, 2.6, 2.6); glow(-1.25, 0, 2.2, 2.4);
  const inner = new THREE.PointLight(0xffffff, 2.4, 2.2, 1.6); inner.position.set(.1, 1.9, -.1); inner.userData.i = 2.4; scene.add(inner); leaks.door.push(inner);
  // 안에서 새어 나오는 빛(바닥 전구색·기둥 안 흰빛·빛 틈)을 켜고 끔
  const GROUP = { '당구대_바닥LED': 'table', '옆면_빛틈': 'table', '기둥_바닥LED': 'door', '안쪽_LED바': 'door', '타공빛_앞': 'door', '타공빛_옆': 'door' }, lmats = { table: [], door: [] }, lit = { table: true, door: true };
  // 유광 패널·거울면에 실제 전시장(바닥 빛·벽·화면)이 비치게: 방을 한 번 둘러 찍어 반사로 씀. 조명을 켜고 끌 때 다시 찍음
  const GLOSS = /^(유광검정_패널|당구대_밑판_검정|당구대_윗판_검정|안쪽_거울면|모니터_베젤)$/, gloss = []; let ready = false, crt = null, ccam = null, env = null;
  function bake() {
    if (!ready) return;
    try {
      if (!crt) { crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }); ccam = new THREE.CubeCamera(.1, 30, crt); ccam.position.set(-.7, 1.05, .9); }
      for (const o of gloss) o.visible = false; ccam.update(renderer, scene); for (const o of gloss) o.visible = true;
      const old = env; env = pm.fromCubemap(crt.texture); if (old) old.dispose();
      for (const o of gloss) { const m = o.material; m.envMap = env.texture; m.envMapIntensity = m.name === '안쪽_거울면' ? 1.4 : 2.2; m.needsUpdate = true; }
    } catch (e) { for (const o of gloss) o.visible = true; }
  }
  function leak(k, on) { if (!(k in lit)) return; lit[k] = on; for (const l of leaks[k]) l.intensity = on ? l.userData.i : 0; for (const m of lmats[k]) m.emissiveIntensity = on ? m.userData.ei : 0; bake(); }

  new GLTFLoader().load('assets/model/hwansang_install.gltf.json', g => {
    g.scene.traverse(o => { if (!o.isMesh || !o.material) return; if (o.material.map) o.material.map.anisotropy = 8; let k = null, n = o; while (n && !k) { k = GROUP[n.name]; n = n.parent; } if (k) { const ei = o.material.emissiveIntensity; o.material = o.material.clone(); o.material.userData.ei = ei; lmats[k].push(o.material); } });
    scene.add(g.scene); g.scene.traverse(o => { if (o.isMesh && o.material && GLOSS.test(o.material.name)) gloss.push(o); }); ready = true; leak('table', lit.table); leak('door', lit.door); if (onReady) onReady();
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
