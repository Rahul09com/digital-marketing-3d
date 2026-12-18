// Digital Marketing 3D — scroll-driven Three.js experience
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BUDGET, CHANNELS, FUNNEL, PHASES, initUI } from './ui.js';

const isMobile = matchMedia('(max-width: 820px)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.3 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060f);
scene.fog = new THREE.Fog(0x05060f, 30, 64);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 600);

scene.add(new THREE.HemisphereLight(0x8fa8ff, 0x10061f, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(10, 20, 15); scene.add(key);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), isMobile ? 0.75 : 0.9, 0.5, 0.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- helpers ----------
const C = { a: 0x7c5cff, b: 0x18c3e6, c: 0x22d39a, d: 0xffc247, e: 0xff5c8a, blue: 0x4f8bff };
const glowMat = (color, intensity = 1.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: .35, metalness: .2 });
const glassMat = (color, opacity = .28) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .35, transparent: true, opacity, roughness: .15, metalness: .4, side: THREE.DoubleSide, depthWrite: false });
function label(text, { size = 1, color = '#ffffff', sub = '', bg = 'rgba(10,14,36,0.72)' } = {}) {
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  const fs = 64; ctx.font = `700 ${fs}px Inter, Segoe UI, sans-serif`;
  const w1 = ctx.measureText(text).width; ctx.font = `500 ${fs * .55}px Inter, Segoe UI, sans-serif`; const w2 = sub ? ctx.measureText(sub).width : 0;
  const W = Math.ceil(Math.max(w1, w2) + 70), H = sub ? 150 : 100; c.width = W; c.height = H;
  ctx.fillStyle = bg; ctx.strokeStyle = 'rgba(140,160,255,0.45)'; ctx.lineWidth = 3;
  const r = 26; ctx.beginPath(); ctx.roundRect(2, 2, W - 4, H - 4, r); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.font = `700 ${fs}px Inter, Segoe UI, sans-serif`;
  ctx.fillText(text, W / 2, sub ? 52 : H / 2 + 2);
  if (sub) { ctx.fillStyle = '#9aa3c7'; ctx.font = `500 ${fs * .55}px Inter, Segoe UI, sans-serif`; ctx.fillText(sub, W / 2, 112); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xd6d9e6, transparent: true, depthWrite: false }));
  const h = 1.1 * size * (H / 100); s.scale.set(h * W / H, h, 1); s.renderOrder = 10; return s;
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- stations ----------
// side: +1 = panel on left (object right), -1 = panel on right, 0 = centred
const STATIONS = [
  { side: 0, dist: 21, y: 1 }, { side: 1, dist: 19 }, { side: -1, dist: 22 }, { side: 1, dist: 23 },
  { side: -1, dist: 21 }, { side: 1, dist: 24 }, { side: -1, dist: 25 }, { side: 1, dist: 20 }, { side: 0, dist: 22 },
];
const SPACING = 48;
const groups = STATIONS.map((s, i) => { const g = new THREE.Group(); g.position.set(0, 0, -i * SPACING); scene.add(g); return g; });
const updaters = []; let CUR = null; // each updater knows its station
const reg = fn => updaters.push({ st: CUR, fn });

// starfield along the whole path
{
  const N = isMobile ? 2500 : 6000; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3);
  const palette = [new THREE.Color(C.b), new THREE.Color(C.a), new THREE.Color(0xffffff), new THREE.Color(C.e)];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - .5) * 180; pos[i * 3 + 1] = (Math.random() - .5) * 120; pos[i * 3 + 2] = 40 - Math.random() * (SPACING * STATIONS.length + 80);
    const c = palette[(Math.random() * palette.length) | 0]; col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: .16, vertexColors: true, transparent: true, opacity: .85, depthWrite: false, fog: false }));
  scene.add(stars); reg(t => { stars.rotation.z = t * .004; });
}

// 0 — HERO: connected globe with orbiting channels
{
  CUR = 0; const g = groups[0]; const R = 5.2;
  const core = new THREE.Mesh(new THREE.SphereGeometry(R * .97, 64, 64), new THREE.MeshStandardMaterial({ color: 0x0b1030, emissive: 0x101a55, emissiveIntensity: .6, roughness: .6 }));
  g.add(core);
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R, 4)), new THREE.LineBasicMaterial({ color: C.b, transparent: true, opacity: .16 }));
  g.add(wire);
  // nodes
  const nodes = []; const nodeGeo = new THREE.SphereGeometry(.09, 12, 12);
  for (let i = 0; i < 70; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(R); nodes.push(v); const m = new THREE.Mesh(nodeGeo, glowMat(i % 3 ? C.b : C.e, 3)); m.position.copy(v); g.add(m); }
  // arcs
  const arcs = [];
  for (let i = 0; i < 26; i++) {
    const a = nodes[(Math.random() * nodes.length) | 0], b = nodes[(Math.random() * nodes.length) | 0]; if (a.distanceTo(b) < 2) continue;
    const mid = a.clone().add(b).multiplyScalar(.5).normalize().multiplyScalar(R + a.distanceTo(b) * .45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));
    const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: i % 2 ? C.b : C.a, dashSize: .5, gapSize: .35, transparent: true, opacity: .9 }));
    line.computeLineDistances(); g.add(line); arcs.push(line);
  }
  // orbiting channel planets
  const orbit = new THREE.Group(); g.add(orbit);
  const cols = [C.a, C.b, C.c, C.d, C.e, C.blue, C.a, C.b, C.c];
  CHANNELS.forEach((ch, i) => {
    const ang = i / CHANNELS.length * Math.PI * 2; const r = R + 3.2 + (i % 2) * .8;
    const p = new THREE.Mesh(new THREE.SphereGeometry(.32, 24, 24), glowMat(cols[i], 2.2)); p.position.set(Math.cos(ang) * r, Math.sin(i * 1.7) * 1.4, Math.sin(ang) * r); orbit.add(p);
  });
  const ringGeo = new THREE.TorusGeometry(R + 3.6, .015, 8, 200);
  const ring = new THREE.Mesh(ringGeo, glowMat(C.b, 1.2)); ring.rotation.x = Math.PI / 2; g.add(ring);
  const ring2 = ring.clone(); ring2.rotation.x = Math.PI / 2.4; ring2.rotation.y = .4; ring2.scale.setScalar(1.12); g.add(ring2);
  reg(t => { arcs.forEach(l => l.material.dashOffset = -t * 1.2); orbit.rotation.y = t * .18; orbit.rotation.x = Math.sin(t * .2) * .15; ring2.rotation.z = t * .05; });
  // nodes, arcs and wireframe spin together with the globe
  const spin = new THREE.Group(); g.children.slice(1).filter(c => c !== orbit && c !== ring && c !== ring2).forEach(c => spin.add(c)); g.add(spin);
  reg(t => { spin.rotation.y = t * .08; });
}

// 1 — OWNED / EARNED / PAID rings
{
  CUR = 1; const g = groups[1]; const items = [['Owned', C.b, [-2.1, 1.2]], ['Earned', C.c, [2.1, 1.2]], ['Paid', C.e, [0, -2.2]]];
  const rings = items.map(([name, col, [x, y]], i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(3.1, .16, 24, 160), glowMat(col, 1.8)); m.position.set(x, y, 0); g.add(m);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3, 64), glassMat(col, .12)); disc.position.copy(m.position); g.add(disc);
    const l = label(name, { size: 1.1, color: '#' + new THREE.Color(col).getHexString() }); l.position.set(x * 1.9, y * 1.9 + (i === 2 ? -1.6 : .6), .5); g.add(l);
    return m;
  });
  const center = label('Your brand', { size: .8 }); center.position.set(0, .2, 1); g.add(center);
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 1), glowMat(C.d, 2.5)); heart.position.set(0, .2, 0); g.add(heart);
  reg(t => { rings.forEach((r, i) => { r.rotation.x = Math.sin(t * .6 + i) * .5; r.rotation.y = Math.cos(t * .5 + i * 2) * .5; }); heart.rotation.y = t; g.rotation.y = Math.sin(t * .25) * .25; });
}

// 2 — FUNNEL with leads flowing through
{
  CUR = 2; const g = groups[2]; const cols = FUNNEL.map(f => f.color);
  const levels = 5, H = 2.1, top = 6.2, bottom = 1.1; const totalH = levels * H; const y0 = totalH / 2;
  const rAt = y => bottom + (top - bottom) * ((y + y0) / totalH);
  for (let i = 0; i < levels; i++) {
    const yt = y0 - i * H, yb = yt - H + .18;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rAt(yt), rAt(yb), yt - yb, 72, 1, true), glassMat(cols[i], .3)); m.position.y = (yt + yb) / 2; g.add(m);
    [yt, yb].forEach(y => { const loop = new THREE.Mesh(new THREE.TorusGeometry(rAt(y), .04, 8, 120), glowMat(cols[i], 2.4)); loop.rotation.x = Math.PI / 2; loop.position.y = y; g.add(loop); });
    const l = label(FUNNEL[i].name, { size: .75, color: cols[i], sub: FUNNEL[i].kpi }); l.position.set(-(rAt(yt) + 3.4), (yt + yb) / 2, 0); g.add(l);
  }
  // particles = people. Each has an exit depth; most leave before the bottom.
  const N = isMobile ? 700 : 1600; const pos = new Float32Array(N * 3); const st = [];
  const reset = (i, randomY) => { const ex = Math.random(); st[i] = { y: randomY ? -y0 + Math.random() * (totalH + 3) : y0 + 2 + Math.random() * 2, a: Math.random() * Math.PI * 2, rf: Math.sqrt(Math.random()) * .92, exit: ex < .45 ? 0 : ex < .7 ? 1 : ex < .86 ? 2 : ex < .96 ? 3 : 4, sp: .9 + Math.random() * .8 }; };
  for (let i = 0; i < N; i++) reset(i, true);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .13, color: 0xbfe9ff, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(pts);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.7), glowMat(C.d, 3)); gem.position.y = -y0 - 1.2; g.add(gem);
  reg((t, dt, active) => {
    if (!active) return;
    for (let i = 0; i < N; i++) {
      const s = st[i]; s.y -= dt * 2.2 * s.sp; s.a += dt * .6;
      const level = Math.min(levels - 1, Math.max(0, Math.floor((y0 - s.y) / H)));
      const leaving = s.y < y0 && level > s.exit;
      const r = (s.y > y0 ? top + (s.y - y0) * .8 : rAt(Math.max(-y0, s.y))) * s.rf * (leaving ? 1 + (level - s.exit) * .9 : 1);
      pos[i * 3] = Math.cos(s.a) * r; pos[i * 3 + 1] = s.y; pos[i * 3 + 2] = Math.sin(s.a) * r;
      if (s.y < -y0 - 1.2 || (leaving && r > top * 1.6)) reset(i, false);
    }
    geo.attributes.position.needsUpdate = true; g.rotation.y = t * .12; gem.rotation.y = t * 1.5;
  });
}

// 3 — CHANNEL RING
const channelMeshes = [];
{
  CUR = 3; const g = groups[3]; const R = 7.4;
  const geos = [new THREE.OctahedronGeometry(.95), new THREE.BoxGeometry(1.3, 1.3, 1.3), new THREE.TorusGeometry(.75, .28, 16, 48), new THREE.DodecahedronGeometry(.95), new THREE.IcosahedronGeometry(.95), new THREE.ConeGeometry(.9, 1.6, 32), new THREE.TorusKnotGeometry(.55, .18, 96, 16), new THREE.TetrahedronGeometry(1.1), new THREE.SphereGeometry(.9, 32, 32)];
  const cols = [C.c, C.d, C.e, C.a, C.b, 0xff4d4d, C.blue, C.d, 0x25d366];
  const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 2), glowMat(C.b, 1.4)); g.add(hub);
  const hubWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.2, 1)), new THREE.LineBasicMaterial({ color: C.a, transparent: true, opacity: .4 })); g.add(hubWire);
  const hubLabel = label('Your business', { size: .7 }); hubLabel.position.set(0, -2.7, 0); g.add(hubLabel);
  const ring = new THREE.Group(); g.add(ring);
  CHANNELS.forEach((ch, i) => {
    const ang = i / CHANNELS.length * Math.PI * 2;
    const holder = new THREE.Group(); holder.position.set(Math.cos(ang) * R, Math.sin(ang * 2) * .8, Math.sin(ang) * R); ring.add(holder);
    const m = new THREE.Mesh(geos[i], new THREE.MeshStandardMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: .7, roughness: .25, metalness: .5 })); holder.add(m);
    const l = label(ch.short, { size: .62 }); l.position.y = 1.7; holder.add(l);
    const spoke = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), holder.position.clone()]), new THREE.LineDashedMaterial({ color: cols[i], dashSize: .3, gapSize: .25, transparent: true, opacity: .6 }));
    spoke.computeLineDistances(); ring.add(spoke);
    m.userData = { index: i, base: .7, spoke }; channelMeshes.push(m);
  });
  reg((t, dt) => {
    ring.rotation.y = t * .1; hub.rotation.y = -t * .3; hubWire.rotation.x = t * .2;
    channelMeshes.forEach((m, i) => {
      m.rotation.x = t * .5 + i; m.rotation.y = t * .7 + i;
      const target = m.userData.hot ? 1.45 : 1; m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, target, 6, dt));
      m.material.emissiveIntensity = THREE.MathUtils.damp(m.material.emissiveIntensity, m.userData.hot ? 2.6 : .7, 6, dt);
      m.userData.spoke.material.dashOffset = -t * (m.userData.hot ? 3 : 1);
    });
  });
}
export function highlightChannel(i) { channelMeshes.forEach(m => m.userData.hot = m.userData.index === i); }

// 4 — STRATEGY STAIRS with travelling rocket
{
  CUR = 4; const g = groups[4]; const cols = [C.a, C.blue, C.b, C.c, C.d]; const pts = [];
  PHASES.forEach((p, i) => {
    const x = -7 + i * 3.5, y = -3.5 + i * 1.6, z = Math.sin(i) * 1.5;
    const step = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, .45, 6), new THREE.MeshStandardMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: .5, roughness: .3, metalness: .6 }));
    step.position.set(x, y, z); g.add(step);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.55, .03, 8, 64), glowMat(cols[i], 2.5)); halo.rotation.x = Math.PI / 2; halo.position.set(x, y + .25, z); g.add(halo);
    const l = label(p.name, { size: .62, sub: p.days }); l.position.set(x, y + 1.6, z); g.add(l);
    pts.push(new THREE.Vector3(x, y + .45, z));
  });
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, .05, 8, false), glowMat(C.b, 2)); g.add(tube);
  const rocket = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 24), glowMat(0xffffff, 1.2)); body.rotation.z = -Math.PI / 2; rocket.add(body);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.22, .7, 16), glowMat(C.d, 4)); flame.rotation.z = Math.PI / 2; flame.position.x = -.8; rocket.add(flame);
  g.add(rocket);
  const tmp = new THREE.Vector3();
  reg(t => {
    const u = (t * .09) % 1; curve.getPointAt(u, rocket.position); rocket.position.y += .55; curve.getTangentAt(u, tmp);
    rocket.lookAt(rocket.position.clone().add(tmp)); rocket.rotateY(-Math.PI / 2); flame.scale.y = 1 + Math.sin(t * 30) * .25;
    g.rotation.y = Math.sin(t * .2) * .15;
  });
}

// 5 — KPI GROWTH BARS
{
  CUR = 5; const g = groups[5]; const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const vals = months.map((_, i) => 1 + Math.pow(1.23, i) * .55);
  const max = Math.max(...vals); const bars = [];
  const floor = new THREE.GridHelper(18, 18, C.a, 0x1a2250); floor.position.y = -4; floor.material.transparent = true; floor.material.opacity = .5; g.add(floor);
  const linePts = [];
  vals.forEach((v, i) => {
    const h = v / max * 8; const x = -7.7 + i * 1.4; const c = new THREE.Color(C.a).lerp(new THREE.Color(C.c), i / 11);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.85, 1, .85), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .22, roughness: .3, metalness: .5 }));
    bar.position.set(x, -4, 0); bar.scale.y = .01; bar.userData.h = h; g.add(bar); bars.push(bar);
    const l = label(months[i], { size: .4, bg: 'rgba(0,0,0,0)' }); l.position.set(x, -4.7, .8); g.add(l);
    linePts.push(new THREE.Vector3(x, -4 + h + .6, 0));
  });
  const curve = new THREE.CatmullRomCurve3(linePts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, .07, 8, false), glowMat(C.d, 2.4)); g.add(tube);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 16), glowMat(0xffffff, 3)); g.add(dot);
  const title = label('Revenue growth', { size: .8, sub: 'ROAS ↑ · CAC ↓ · LTV ↑' }); title.position.set(-4, 6.2, 0); g.add(title);
  let grow = 0;
  reg((t, dt, active) => {
    grow = THREE.MathUtils.damp(grow, active ? 1 : 0, 2.2, dt);
    bars.forEach((b, i) => { const k = THREE.MathUtils.clamp(grow * 1.6 - i * .05, .01, 1); b.scale.y = b.userData.h * k; b.position.y = -4 + b.scale.y / 2; });
    tube.scale.y = Math.max(.001, grow); tube.position.y = -4 * (1 - grow);
    curve.getPointAt((t * .12) % 1, dot.position); dot.position.y = -4 + (dot.position.y + 4) * grow;
    g.rotation.y = -.25 + Math.sin(t * .2) * .12;
  });
}

// 6 — BUDGET DONUT
{
  CUR = 6; const g = groups[6]; const total = BUDGET.reduce((a, b) => a + b.pct, 0); let a0 = Math.PI / 2;
  const slices = [];
  BUDGET.forEach((b, i) => {
    const ang = b.pct / total * Math.PI * 2; const r1 = 2.6, r2 = 5.4;
    const shape = new THREE.Shape(); shape.absarc(0, 0, r2, a0, a0 + ang - .03, false); shape.absarc(0, 0, r1, a0 + ang - .03, a0, true);
    const depth = .6 + b.pct / 10;
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 3, curveSegments: 48 });
    const col = new THREE.Color(b.color);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .16, roughness: .35, metalness: .35 }));
    const mid = a0 + ang / 2; m.userData = { dir: new THREE.Vector2(Math.cos(mid), Math.sin(mid)), i };
    g.add(m); slices.push(m);
    if (b.pct >= 10) { const l = label(b.pct + '%', { size: .55, bg: 'rgba(0,0,0,0.45)' }); l.position.set(Math.cos(mid) * 6.6, Math.sin(mid) * 6.6, 1.2); g.add(l); }
    a0 += ang;
  });
  const centre = label('₹1,00,000', { size: .75, sub: 'per month' }); centre.position.set(0, 0, 1.5); g.add(centre);
  g.rotation.x = -.85;
  let hot = -1; window.addEventListener('budget-hover', e => hot = e.detail);
  reg((t, dt) => {
    g.rotation.z = t * .12;
    slices.forEach((s, i) => { const out = i === hot ? .9 : .12 + Math.max(0, Math.sin(t * 1.4 - i * .8)) * .18; s.position.x = THREE.MathUtils.damp(s.position.x, s.userData.dir.x * out, 6, dt); s.position.y = THREE.MathUtils.damp(s.position.y, s.userData.dir.y * out, 6, dt); });
  });
}

// 7 — CAMPAIGN: phone with live ad + floating notifications
{
  CUR = 7; const g = groups[7];
  const phone = new THREE.Group(); g.add(phone);
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.4, .35), new THREE.MeshStandardMaterial({ color: 0x151a33, roughness: .25, metalness: .8 })); phone.add(body);
  const screenTex = canvasTex(512, 1024, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b3b2e'); gr.addColorStop(1, '#0b1a14'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.font = '600 30px Inter, sans-serif'; x.fillText('glowleaf.organics', 70, 70); x.fillStyle = '#9fd8bf'; x.font = '24px Inter, sans-serif'; x.fillText('Sponsored', 70, 104);
    x.beginPath(); x.arc(40, 80, 22, 0, 7); x.fillStyle = '#22d39a'; x.fill();
    const g2 = x.createRadialGradient(256, 430, 20, 256, 430, 260); g2.addColorStop(0, '#9bf0c9'); g2.addColorStop(1, '#13392a'); x.fillStyle = g2; x.fillRect(20, 140, 472, 500);
    x.fillStyle = '#f4fff9'; x.beginPath(); x.roundRect(196, 260, 120, 260, 30); x.fill(); x.fillStyle = '#22d39a'; x.fillRect(196, 330, 120, 70);
    x.fillStyle = '#ffffff'; x.font = '800 52px Inter, sans-serif'; x.fillText('15% OFF', 60, 720); x.font = '30px Inter, sans-serif'; x.fillStyle = '#cfeee0'; x.fillText('your first natural glow kit', 60, 765);
    x.fillStyle = '#22d39a'; x.beginPath(); x.roundRect(60, 810, 392, 80, 40); x.fill(); x.fillStyle = '#05140d'; x.font = '700 32px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('Shop now', 256, 862);
    x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = '28px Inter, sans-serif'; x.fillText('♥ 2,341    💬 186    ➤ 92', 60, 960);
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 7.8), new THREE.MeshBasicMaterial({ map: screenTex, color: 0xb8b8b8 })); screen.position.z = .181; phone.add(screen);
  const notes = [['🛒 New order · ₹1,299', C.c, [5, 3]], ['❤️ +2.3k likes on Reel', C.e, [-2.6, 5.2]], ['📈 ROAS 3.1×', C.d, [5.2, -0.6]], ['💬 “Is it for oily skin?”', C.b, [-2.4, -5.2]], ['✉️ Email open rate 41%', C.a, [4.6, -3.8]]];
  const floats = notes.map(([t, col, [x, y]], i) => { const l = label(t, { size: .62, color: '#' + new THREE.Color(col).getHexString() }); l.position.set(x, y, 1.5 + (i % 2)); g.add(l); return l; });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(5.6, .03, 8, 160), glowMat(C.c, 2)); g.add(halo);
  reg(t => { phone.rotation.y = Math.sin(t * .5) * .35; phone.position.y = Math.sin(t * .8) * .2; floats.forEach((f, i) => f.position.y += Math.sin(t * 1.2 + i) * .004); halo.rotation.x = t * .3; halo.rotation.y = t * .2; });
}

// 8 — FLYWHEEL
{
  CUR = 8; const g = groups[8]; const steps = ['Attract', 'Engage', 'Convert', 'Delight', 'Measure']; const cols = [C.a, C.b, C.c, C.d, C.e];
  const wheel = new THREE.Group(); g.add(wheel);
  const torus = new THREE.Mesh(new THREE.TorusGeometry(5.5, .22, 24, 200), glowMat(C.blue, 1.4)); wheel.add(torus);
  steps.forEach((s, i) => {
    const a = i / steps.length * Math.PI * 2;
    const n = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 32), glowMat(cols[i], 2.4)); n.position.set(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 0); wheel.add(n);
    const l = label(s, { size: .7, color: '#' + new THREE.Color(cols[i]).getHexString() }); l.position.set(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 0); wheel.add(l);
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2, .5, 220, 32, 2, 3), new THREE.MeshStandardMaterial({ color: C.a, emissive: C.a, emissiveIntensity: .8, roughness: .2, metalness: .7 })); g.add(knot);
  reg(t => { wheel.rotation.z = -t * .25; wheel.children.forEach(c => { if (c.isSprite) c.material.rotation = 0; }); knot.rotation.x = t * .3; knot.rotation.y = t * .4; });
}

// ---------- camera path ----------
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function pose(i, outPos, outLook) {
  const s = STATIONS[i]; const p = groups[i].position;
  const mobile = innerWidth < 820;
  const shift = mobile ? 0 : s.side * -6.2 * Math.min(1, innerWidth / 1400 + .15);
  outLook.set(p.x + shift, p.y + (s.y || 0) + (mobile && i > 0 ? -5.5 : 0), p.z);
  const dist = s.dist * (mobile ? 1.45 : 1) * (innerWidth / innerHeight < 1.2 && !mobile ? 1.15 : 1);
  outPos.set(outLook.x + s.side * -2.5, outLook.y + 3 + (i % 2 ? 1 : -.5), p.z + dist);
}
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), curPos = new THREE.Vector3(), curLook = new THREE.Vector3();
let progress = 0; // float station index
pose(0, curPos, curLook);
const mouse = new THREE.Vector2();
addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });

// hover on channel meshes
const ray = new THREE.Raycaster(); let hoverIdx = -1;
addEventListener('pointermove', () => {
  if (Math.abs(progress - 3) > .6) return;
  ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(channelMeshes, false)[0];
  const idx = hit ? hit.object.userData.index : -1; if (idx !== hoverIdx) { hoverIdx = idx; highlightChannel(idx); window.dispatchEvent(new CustomEvent('channel-3d', { detail: idx })); }
});

// ---------- loop ----------
let last = performance.now(), t = 0;
function frame() {
  const now = performance.now(); const dt = Math.min((now - last) / 1000, .05); last = now; t += reduced ? dt * .25 : dt;
  const i = Math.min(STATIONS.length - 2, Math.floor(progress)); const f = THREE.MathUtils.smootherstep(progress - i, 0, 1);
  pose(i, tmpA, tmpB); pose(i + 1, camPos, camLook); camPos.lerp(tmpA, 1 - f); camLook.lerp(tmpB, 1 - f);
  camPos.x += mouse.x * .9; camPos.y += mouse.y * .6;
  const k = 1 - Math.exp(-dt * 3.2); curPos.lerp(camPos, k); curLook.lerp(camLook, k);
  camera.position.copy(curPos); camera.lookAt(curLook);
  for (const u of updaters) u.fn(t, dt, u.st == null || Math.abs(progress - u.st) < 1.3);
  composer.render();
  requestAnimationFrame(frame);
}

function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); bloom.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);

initUI({ setProgress: p => progress = p, highlightChannel });
requestAnimationFrame(frame);
setTimeout(() => document.getElementById('loader').classList.add('done'), 300);
