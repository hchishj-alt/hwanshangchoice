// 전시 설치물 3D 보기 — three.js 0.170.0 (MIT, assets/vendor/three)
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

export function start(box, onReady, onFail) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  box.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x040305);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .05;
  const cam = new THREE.PerspectiveCamera(42, 1, .05, 60); cam.position.set(-2.4, 1.6, 3.9);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.target.set(-.6, 1.0, 0); ctl.enableDamping = true; ctl.dampingFactor = .08;
  ctl.minDistance = 1.2; ctl.maxDistance = 5; ctl.maxPolarAngle = Math.PI * .495; ctl.enablePan = false; ctl.autoRotate = true; ctl.autoRotateSpeed = .5;
  renderer.domElement.addEventListener('pointerdown', () => { ctl.autoRotate = false; }, { passive: true });
  // 조명: 어두운 전시장 + 천장 스팟 + 바닥으로 새는 전구색 LED
  scene.add(new THREE.HemisphereLight(0xdfe4ff, 0x1a1820, .1));   // 어둠이 뭉치지 않게 전체를 받쳐 주는 빛
  const sp = (x, y, z, i, tx, tz) => { const l = new THREE.SpotLight(0xffe0b8, i, 12, .7, .7, 1.6); l.position.set(x, y, z); l.target.position.set(tx, 0, tz); scene.add(l, l.target); };
  // 전시장: 깔끔한 화이트 큐브(대리석 바닥·흰 벽) + 천장 레일 조명. 모델 파일의 옛 방(마루·칸막이·검은 천장)은 숨김
  const ROOM = /^(바닥_단풍마루|벽_백색칸막이|천장_검정|칸막이_알루미늄|포스터_검정)$/;
  { const X0 = -3.9, X1 = 3.7, Z0 = -2.4, Z1 = 4.2, HH = 3.1, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, w = X1 - X0, d = Z1 - Z0;
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#d6d3ce'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '196,194,190'},${.05 + rnd() * .07})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 80 + rnd() * 260, 40 + rnd() * 140, rnd() * 3, 0, 6.3); g.fill(); }   // 옅은 얼룩
    g.filter = 'blur(1.2px)';
    for (let i = 0; i < 26; i++) { let x = rnd() * 1024, y = rnd() * 1024, an = rnd() * 6.3; g.strokeStyle = `rgba(84,82,80,${.16 + rnd() * .34})`; g.lineWidth = .6 + rnd() * 1.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 30; k++) { an += (rnd() - .5) * .9; x += Math.cos(an) * 26; y += Math.sin(an) * 26; g.lineTo(x, y); } g.stroke(); }   // 결
    g.filter = 'none'; g.strokeStyle = 'rgba(90,88,86,.28)'; g.lineWidth = 1.5; g.strokeRect(0, 0, 1024, 1024);   // 타일 줄눈
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 1.2, d / 1.2); tex.anisotropy = 8;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshPhysicalMaterial({ map: tex, color: 0x34323a, roughness: .2, metalness: 0, clearcoat: .5, clearcoatRoughness: .08 })); floor.rotation.x = -Math.PI / 2; floor.position.set(cx, .001, cz); floor.material.name = '바닥_대리석'; scene.add(floor);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(w, HH, d), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial({ color: i === 2 ? 0x060608 : 0x0e0d11, roughness: .96, side: THREE.BackSide, visible: i !== 3 }))); shell.position.set(cx, HH / 2, cz); scene.add(shell);   // 안쪽 면만 그려서 밖에서 봐도 가리지 않음
    const black = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .5 }), lens = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff0dc, emissiveIntensity: 6 });
    const rail = (z, heads, show = true) => { const r = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, .035, .05), black); r.position.set(cx, HH - .03, z); if (show) scene.add(r);   // show=false: 빛만 두고 레일·등기구는 안 그림(앞쪽은 화면에 자꾸 걸려서)
      for (const [x, tx, tz, i] of heads) { const h = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .16, 18), black), l = new THREE.Mesh(new THREE.CircleGeometry(.04, 18), lens), st = new THREE.Mesh(new THREE.BoxGeometry(.02, .09, .02), black);
        b.rotation.x = Math.PI / 2; l.position.z = .081; h.add(b, l); h.position.set(x, HH - .14, z); h.lookAt(tx, .9, tz); st.position.set(x, HH - .08, z); if (show) scene.add(h, st);
        if (i) { const s = new THREE.SpotLight(0xfff0dc, i * 11, 10, .4, .9, 1.4); s.position.set(x, HH - .16, z); s.target.position.set(tx, .6, tz); scene.add(s, s.target); } } };
    rail(2.3, [[-2.6, -1.9, .3, 5], [-1.1, -1.2, 0, 0], [.2, .1, .5, 4.5], [1.8, .6, .2, 0]], false);
    rail(-1.3, [[-2.4, -1.6, -.2, 4], [-.6, -1, 0, 0], [.9, .2, -.2, 4], [2.4, 1.2, 0, 0]]); }
  { const d = new THREE.DirectionalLight(0xfff6ea, .07); d.position.set(-2.5, 3, 4); scene.add(d); const d2 = new THREE.DirectionalLight(0xeef0ff, .05); d2.position.set(3, 2.5, -2); scene.add(d2); }   // 검은 패널 면이 뭉치지 않게 앞·뒤에서 받쳐 주는 빛
  const leaks = { table: [], door: [] }, glow = (x, z, i, d) => { const l = new THREE.PointLight(0xffe2b0, i, d, 1.7); l.position.set(x, .09, z); l.userData.i = i; scene.add(l); leaks[x < -.6 ? 'table' : 'door'].push(l); };
  glow(0, 0, 6, 3.2); glow(-1.85, 0, 4.6, 3.2); glow(-1.25, 0, 4, 3);
  const inner = new THREE.PointLight(0xffffff, 1.2, 2.2, 1.6); inner.position.set(.1, 1.9, -.1); inner.userData.i = 1.2; scene.add(inner); leaks.door.push(inner);
  // 당구대 네 면 아래로 은은하게 번지는 빛 + 바닥에 깔리는 빛 웅덩이(더하기 섞기라 바닥이 타지 않음)
  const pool = (col, x, z, w, d, op) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col); gr.addColorStop(.45, col.replace(/[\d.]+\)$/, '.28)')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .006, z); m.renderOrder = 2; scene.add(m); return m; };
  const pools = { table: [pool('rgba(255,214,160,.9)', -1.55, 0, 3.7, 2.9, .62)], door: [pool('rgba(255,214,160,.9)', 0, 0, 2.3, 2.3, .5)] };
  // 화면에서 나오는 빛: 아트필름 화면은 푸른빛으로 앞바닥을, 얼굴 화면은 옅은 보랏빛으로 당구대 위를 비춤(항상 켜짐)
  { const scr = (col, i, p, t, ang) => { const l = new THREE.SpotLight(col, i, 5.5, ang, 1, 1.3); l.position.set(...p); l.target.position.set(...t); scene.add(l, l.target); };
    scr(0x8fbcff, 7, [.05, 1.74, .68], [.05, .2, 2.7], 1.05); scr(0xcdc6ff, 4.5, [-.66, 1.59, .02], [-2.1, .7, .02], .95);
    pool('rgba(120,170,255,.9)', .05, 1.9, 2.8, 2.6, .5); }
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
      for (const o of gloss) { const m = o.material; m.envMap = env.texture; if (m.name === '안쪽_거울면') { m.envMapIntensity = .25; m.roughness = .55; m.metalness = .1; m.color.setRGB(.012, .012, .014); } else m.envMapIntensity = 3.2; m.needsUpdate = true; }
    } catch (e) { for (const o of gloss) o.visible = true; }
  }
  function leak(k, on) { if (!(k in lit)) return; lit[k] = on; for (const l of leaks[k]) l.intensity = on ? l.userData.i : 0; for (const m of pools[k]) m.visible = on; for (const m of lmats[k]) m.emissiveIntensity = on ? m.userData.ei : 0; bake(); }

  new GLTFLoader().load('assets/model/hwansang_install.gltf.json', g => {
    g.scene.traverse(o => { if (!o.isMesh || !o.material) return; if (ROOM.test(o.material.name)) { o.visible = false; return; } if (o.material.map) o.material.map.anisotropy = 8; let k = null, n = o; while (n && !k) { k = GROUP[n.name]; n = n.parent; } if (k) { const ei = o.material.emissiveIntensity; o.material = o.material.clone(); o.material.userData.ei = ei; lmats[k].push(o.material); } });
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
