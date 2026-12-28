// Small 3D stage shared by the demos: camera drag, picking, resize and pausing when hidden.
const col = h => new THREE.Color(h).convertSRGBToLinear();
const mat = (c, o = {}) => { if (o.emissive != null) o.emissive = col(o.emissive); return new THREE.MeshStandardMaterial({ color: col(c), roughness: .6, metalness: .05, ...o }); };
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
function mesh(g, m, x = 0, y = 0, z = 0, p) { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; if (p) p.add(q); return q; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = q => q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function stage(el, o) {
  o = { fov: 32, dist: 30, yaw: .6, pitch: .3, target: [0, 0, 0], pmin: .05, pmax: 1.2, dmin: 10, dmax: 80, shadow: 16, zoom: true, ...o };
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { el.innerHTML = '<p style="padding:24px">This view needs 3D graphics, which are turned off in this browser.</p>'; return null; }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = o.exposure || 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true; el.appendChild(R.domElement);
  const c = R.domElement; c.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(o.fov, 1, .1, 400), ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const S = { scene, cam, R, el: c, yaw: o.yaw, pitch: o.pitch, dist: o.dist, target: new THREE.Vector3(...o.target), auto: !calm && o.auto, frame: null, picks: [], onHover: null, onPick: null, fit: 1 };
  let y = S.yaw, p = S.pitch, d = S.dist, t = S.target.clone(), pts = new Map(), moved = 0, pinch = 0;
  const hit = e => { const r = c.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(S.picks, false).find(h => h.object.visible); return h || null; };
  c.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; S.auto = false; try { c.setPointerCapture(e.pointerId); } catch (_) {} c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (a) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; moved += Math.abs(dx) + Math.abs(dy); if (pts.size === 2) { const q = [...pts.values()], n = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (pinch) S.dist = clamp(S.dist * pinch / n, o.dmin, o.dmax); pinch = n; } else { S.yaw -= dx * .007; if (e.pointerType === 'mouse') S.pitch = clamp(S.pitch + dy * .005, o.pmin, o.pmax); } pts.set(e.pointerId, [e.clientX, e.clientY]); } else if (S.onHover) { const h = hit(e); S.onHover(h, e); c.style.cursor = h ? 'pointer' : 'grab'; } });
  const up = e => { if (pts.has(e.pointerId) && moved < 7 && S.onPick && e.type === 'pointerup') S.onPick(hit(e), e); pts.delete(e.pointerId); pinch = 0; c.style.cursor = 'grab'; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', e => S.onHover && !pts.size && S.onHover(null, e));
  if (o.zoom) c.addEventListener('wheel', e => { if (!e.ctrlKey && !o.freeZoom) return; e.preventDefault(); S.dist = clamp(S.dist * (1 + e.deltaY * .001), o.dmin, o.dmax); }, { passive: false });
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; S.fit = Math.max(1, (o.aspect || 1.35) / cam.aspect); cam.updateProjectionMatrix(); S.onSize && S.onSize(w, h); };
  new ResizeObserver(size).observe(el); size();
  let last = performance.now(), T = 0, seen = true, run = true;
  S.light = (sky, ground, sun, pos, k = 2, amb = .8) => { const h = new THREE.HemisphereLight(col(sky), col(ground), amb); scene.add(h); const s = new THREE.DirectionalLight(col(sun), k); s.position.set(...pos); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const q = o.shadow; Object.assign(s.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 120 }); s.shadow.bias = -.0005; s.shadow.normalBias = .04; scene.add(s); return s; };
  function loop(n) { if (!seen || document.hidden) { run = false; return; } const dt = Math.min(.05, (n - last) / 1000); last = n; T += dt; if (S.auto) S.yaw += dt * S.auto; const k = calm ? 1 : 1 - Math.pow(.001, dt); y += (S.yaw - y) * k; p += (S.pitch - p) * k; d += (S.dist - d) * k; t.lerp(S.target, k);
    const D = d * S.fit; cam.position.set(t.x + Math.sin(y) * Math.cos(p) * D, t.y + Math.sin(p) * D, t.z + Math.cos(y) * Math.cos(p) * D); cam.lookAt(t); S.frame && S.frame(dt, T); R.render(scene, cam); requestAnimationFrame(loop); }
  const wake = () => { if (!run && seen && !document.hidden) { run = true; last = performance.now(); requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(el); document.addEventListener('visibilitychange', wake); requestAnimationFrame(loop);
  S.screen = v => { const q = v.clone().project(cam), r = c.getBoundingClientRect(); return [(q.x + 1) / 2 * r.width, (1 - q.y) / 2 * r.height, q.z]; };
  return S;
}
