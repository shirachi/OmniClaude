// set-park.js: park bench beside a city street at night (spot `parkNight`, ROOMS.parkNight, 2026-12-12): loneliness, phone scrolling, talks between friends.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (bx, canvasTex, shade, basic, light), hh (hash 0..1) and jungleAir (unused: the set has its own sky dome).
// This file must import nothing and touch no browser global at top level: perf modules import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): ground, paving, hedge, trees, bench, cars and every facade are instanced blocks, one InstancedMesh per tone, emissive = own tone x the mood's
// ambient tint (blue at night, violet at dusk); lit windows, shop glass, signs and lamps are MeshBasic pane instances + additive glow sprites. Canvas only for glows and the sky.
// Proof: reels/_set_park_proof (wide night, medium bench, two-shot lateNight rain-wet, dusk), az -35..35, eye / low cameras.
export const GROUND = -0.8;
const G0 = GROUND;

/** Park bench by a city street at night (SPOTS_FJ.parkNight), stage-local chibi metres, heights above ground. Camera az 0 looks from +z toward the street (-z).
 *  bench: wooden slat bench across the frame, seat x[0]..x[1], z[0]..z[1], seat top seatH, backrest to backTop (cast-iron ends). Sit = pose sit: 1, y: sitY, yaw ~0 (facing the lens):
 *    one actor at seat1 (centre); two at seats2 (left, right; yaw +-10 to turn toward each other). Seat points lie 0.03 in front of the seat's front edge (z -0.105): the card's
 *    hips rest on the edge at seat height and the short legs hang in front of it, never through the slats (keep sitY = seatH - 0.08).
 *  stand = standing spots on the path in front of the bench (right, left, centre). lamp = warm park lantern (post ground point, head = lantern [x, y above ground, z], behind the
 *    bench's left end): its pool of light covers the bench + path. bin = litter bin right of the bench, tree = the big tree behind the bench's right end (canopy from 1.4 up).
 *  path = paved walk z range running along x in front of the bench; bed = low planting strip z range on the path's near edge (tops under 0.45: foreground for the lens, never
 *    stand in it); grass all round. hedge = [z0, z1, h] behind the bench with gap = x range left open (iron rail only: the street shows through); rail = rail top height.
 *  walk = near sidewalk z range, street = asphalt z range (lanes along x), farWalk, shopZ = shop facade line (lit shop windows, flats above, taller blocks + towers behind),
 *  crossing = zebra x range across the street, signal = traffic light ground point (near sidewalk), cars = parked [x, z, dir, colour]; a car passes on the far lane (closed form in t).
 *  moon = sky direction [deg left of -z, elevation deg] (seen over the low roofs from az 5..20).
 *  Keep cameras at az -35..35, h 0.45..1.5, dist 2.5..5.2 from the bench. Moods: PARK_MOODS.night / lateNight (rain, puddles, wet reflections, fewer windows) / dusk. */
export const PARK = {
  bench: { x: [-0.66, 0.66], z: [-0.44, -0.1], seatH: 0.25, backTop: 0.55 }, sitY: 0.17,
  seat1: [0, G0, -0.075], seats2: [[-0.29, G0, -0.075], [0.29, G0, -0.075]],
  stand: [[0.95, G0, 0.55], [-0.9, G0, 0.6], [0.1, G0, 0.75]],
  lamp: { post: [-1.0, G0, -0.6], head: [-0.55, 1.6, -0.42] }, bin: [1.0, G0, -0.3], tree: [1.7, G0, -1.25],
  path: [0.1, 1.3], bed: [1.42, 1.74], hedge: [-2.0, -1.7, 0.42], gap: [-1.5, 1.5], rail: 0.62,
  walk: [-2.95, -2.1], street: [-6.6, -2.95], farWalk: [-7.6, -6.6], shopZ: -7.6,
  crossing: [2.0, 3.1], signal: [1.72, G0, -2.72], moon: [13, 16.5],
  cars: [[0.72, -3.5, 1, '#8a2a2e'], [-2.4, -3.5, 1, '#2f4f78'], [5.0, -3.5, 1, '#b8b4a8'], [-6.4, -3.5, 1, '#3c5a44'], [8.6, -3.5, 1, '#c79a36'],
    [-0.5, -6.05, -1, '#4a4f5c'], [4.6, -6.05, -1, '#7a3a52'], [-4.6, -6.05, -1, '#c8c2b4'], [8.0, -6.05, -1, '#2c3a4e'], [-9.4, -6.05, -1, '#8a5a2e']],
  trees: [[1.7, -1.25, 1.25], [-2.75, -1.2, 1.15], [4.3, -0.95, 1.2], [-5.3, -1.1, 1.3], [7.3, -1.2, 1.2], [-8.1, -0.9, 1.25], [10.6, -1.1, 1.3], [-11.2, -1.2, 1.3],
    [4.2, 2.0, 1.5], [-4.9, 2.6, 1.4], [-4.5, -2.5, 0.95], [5.9, -2.5, 0.95], [-5.7, -7.05, 0.95], [6.3, -7.05, 0.95], [-12.2, -7.05, 1.0], [12.6, -7.05, 1.0]],
};
/** Moods for parkNight: night (lamp-lit bench, blue city, moon), lateNight (rain, puddles + wet reflections, most windows dark), dusk (violet-to-orange sky, lights coming on).
 *  key = daylight left (0 night .. 1 day); wet 0..1 = puddles and reflections; rain 0..1 = the stage's rain. */
export const PARK_MOODS = {
  night:     { gain: '#d2d6f4', lift: '#060918', sat: 1.0, exposure: 0.96, vig: 0.3, hour: 23.5, fjGain: '#eceaf4', fjExposure: 1.0, card: [1.0, 0.86, 0.68], fog: '#28325e', key: 0.12, wet: 0, rain: 0 },
  lateNight: { gain: '#bcc6f0', lift: '#050818', sat: 0.94, exposure: 0.92, vig: 0.36, hour: 23.8, fjGain: '#dfe2f4', fjExposure: 0.96, card: [0.97, 0.86, 0.72], fog: '#1c2548', key: 0, wet: 1, rain: 0.5 },
  dusk:      { gain: '#f0d4e6', lift: '#0a0616', sat: 1.06, exposure: 0.98, vig: 0.24, hour: 21.4, fjGain: '#f6e4ea', fjExposure: 1.0, card: [1.0, 0.88, 0.78], fog: '#9a6c98', key: 0.6, wet: 0, rain: 0 },
};

export function parkSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  /** voxel kit: axis-aligned blocks (x, z centre, y0 = bottom above ground), one InstancedMesh per tone. Lambert, emissive = own tone x tint (set per mood with tint()). */
  function kit(grp, G, shadow) {
    const by = new Map(), geo = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4(), mats = [];
    return { mats,
      add(c, x, y0, z, w, h, d) { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() { for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: c }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.instanceMatrix.needsUpdate = true; im.castShadow = im.receiveShadow = shadow; im.frustumCulled = false; grp.add(im); m.userData.base = m.color.clone(); mats.push(m); } by.clear(); },
      /** per mood: emissive = tone x col (ambient tint), colour = tone x k (k < 1 = rain-wet, darker) */
      tint(col, k = 1) { for (const m of mats) { m.color.copy(m.userData.base).multiplyScalar(k); m.emissive.copy(m.userData.base).multiply(col); } } };
  }
  /** unlit pane kit (lit windows, shop glass, signs, lamp heads): one InstancedMesh, instance colours; the returned material's colour scales them all per mood */
  function glowKit(grp, G) {
    const L = [], geo = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4(), col = new THREE.Color(), mat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    return { mat,
      add(c, x, y0, z, w, h, d) { L.push([c, x, y0 + h / 2, z, w, h, d]); },
      done() { if (!L.length) return; const im = new THREE.InstancedMesh(geo, mat, L.length);
        L.forEach(([c, x, y, z, w, h, d], i) => { M4.makeScale(w, h, d); M4.setPosition(x, G + y, z); im.setMatrixAt(i, M4); im.setColorAt(i, col.set(c)); });
        im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.frustumCulled = false; grp.add(im); } };
  }

  // =============================================================================================================================
  function makeParkNight(grp) {
    const { G, canvasTex, shade, basic, bx, light } = tools(grp), P = PARK;
    const V = kit(grp, G, true), C = kit(grp, G, false);                    // park voxels (near, shadows) and city voxels (street and beyond)
    const litA = glowKit(grp, G), litB = glowKit(grp, G), dim = glowKit(grp, G);   // always-on lights, evening-only windows, dark glass
    const tcache = {}, tones = (hex) => (tcache[hex] ??= [0.84, 0.92, 1, 1.08, 1.16].map((k) => shade(hex, k)));
    const IRON = '#232a2c', IRON2 = '#2c3338';
    // ---- glow textures: radial (sprites), pool (ground light), streak (wet reflections), haze (vertical fade)
    const radialT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const poolT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.6)'); g.addColorStop(0.7, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const streakT = canvasTex(32, 128, (c, w, h) => { for (let x = 0; x < w; x++) { const a = Math.exp(-(((x - w / 2) / (w * 0.22)) ** 2)), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, `rgba(255,255,255,${0.55 * a})`); g.addColorStop(0.95, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, 0, 1, h); } });
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const addM = (hex, map, a) => ({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: a });
    const glows = [], pools = [], streaks = [];
    const glow = (x, y, z, s, hex, a = 0.6, sy = s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial(addM(hex, radialT, a))); sp.scale.set(s, sy, 1); sp.position.set(x, G + y, z); sp.renderOrder = 3; grp.add(sp); glows.push([sp, a]); return sp; };
    const pool = (x, y, z, s, hex, a = 0.25, sz = s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, sz).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(addM(hex, poolT, a))); m.position.set(x, G + y, z); m.renderOrder = 1; grp.add(m); pools.push([m, a]); return m; };
    /** wet reflection: a flat additive streak on the ground from the source foot (x, z) toward the lens (+z), length len (shown by mood.wet) */
    const streak = (x, y, z, w, len, hex, a = 0.5) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(addM(hex, streakT, 0))); m.position.set(x, G + y, z + len / 2); m.renderOrder = 2; grp.add(m); streaks.push([m, a]); };

    // ---- sky dome: night-blue to city-glow gradient (dusk: violet to orange), square stars, a chunky moon. Repainted when the mood changes. Hides Fjällbacka at every az.
    const SW = 2048, SH = 1024, skyT = canvasTex(SW, SH, () => {}), cA = new THREE.Color(), cB = new THREE.Color();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); sky.position.y = G; sky.renderOrder = -3; grp.add(sky);
    // [elevation deg, night, dusk]
    const SKY = [[90, '#040718', '#191a46'], [40, '#081030', '#33296a'], [28, '#0c1640', '#5a3c84'], [18, '#12205a', '#a8587e'], [10, '#1c2a68', '#e88664'], [4, '#2c3274', '#f8a868'], [0, '#3a3874', '#fcc07c'], [-4, '#141a32', '#5c4662'], [-90, '#090c18', '#2a2238']];
    const paintSky = (d, late) => { const c = skyT.image.getContext('2d'), g = c.createLinearGradient(0, 0, 0, SH), ey = (e) => (90 - e) / 180 * SH;
      for (const [e, a, b] of SKY) g.addColorStop((90 - e) / 180, `#${cA.set(a).lerp(cB.set(b), d).multiplyScalar(late ? 0.82 : 1).getHexString()}`);
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, SW, SH);
      for (let i = 0; i < 1700; i++) { const e = 5 + 60 * hh(i * 1.37 + 3) ** 1.6, big = hh(i * 5.3) < 0.2 ? 2 : 1, a = (0.35 + 0.65 * hh(i * 2.9)) * clamp((e - 4) / 8) * (1 - 0.86 * d) * (late ? 0.6 : 1);
        c.globalAlpha = a; c.fillStyle = hh(i * 7.7) < 0.2 ? '#ffe2b8' : hh(i * 7.7) < 0.5 ? '#b8ccff' : '#ffffff'; c.fillRect(Math.floor(hh(i * 3.11 + 1) * SW), Math.floor(ey(e)), big, big); }
      // moon: P.moon = [deg left of -z, elevation]; SphereGeometry u = 0.75 looks down -z, left (-x) = larger u
      const mx = Math.round((0.75 + P.moon[0] / 360) * SW), my = Math.round(ey(P.moon[1])), halo = c.createRadialGradient(mx, my, 0, mx, my, 46);
      halo.addColorStop(0, 'rgba(200,214,255,.34)'); halo.addColorStop(0.3, 'rgba(170,190,255,.14)'); halo.addColorStop(1, 'rgba(150,170,255,0)'); c.globalAlpha = (late ? 0.55 : 1) * (1 - 0.5 * d); c.fillStyle = halo; c.fillRect(mx - 46, my - 46, 92, 92);
      c.globalAlpha = (late ? 0.7 : 1) * (1 - 0.35 * d);
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { if (x * x + y * y > 40) continue; const cr = (x - 2) * (x - 2) + (y + 1) * (y + 1) < 5 || (x + 3) * (x + 3) + (y - 3) * (y - 3) < 3; c.fillStyle = cr ? '#d6ccac' : (x + y < -6 ? '#fffbe8' : '#f4ecd0'); c.fillRect(mx + x, my + y, 1, 1); }
      c.globalAlpha = 1; skyT.needsUpdate = true; };
    // haze sheets between the building rows (aerial depth), coloured from mood.fog
    const sheets = [[-9.3, 0.3, 5], [-13.6, 0.42, 8], [-19.6, 0.5, 13]].map(([z, a, h], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(90, h), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: a })); m.position.set(0, G + h / 2 - 0.1, z); m.renderOrder = -1 + i * 0.01; grp.add(m); return m; });

    // ---- ground: dark base plane, voxel grass (fine near the bench, coarse beyond), flagstone path, brick apron under the bench
    const base = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#15261c' })); base.position.y = G - 0.03; base.receiveShadow = true; grp.add(base);
    const GRASS = ['#2f5a34', '#38683a', '#274d30', '#417540', '#2b5538'], PAVE = ['#77726c', '#6c6862', '#817b73', '#64605c', '#8a847a'], BRICK = ['#6e5248', '#7a5a4c', '#64493f', '#80604f', '#715044'];
    const [pz0, pz1] = P.path, [hz0, hz1, hH] = P.hedge, [gp0, gp1] = P.gap, AX = 1.7, AZ = -0.76;   // apron half width / back edge
    const grassAt = (x, z, s) => V.add(pick(GRASS, hh(x * 7.3 + z * 3.1)), x, -0.06, z, s, 0.08 + 0.05 * hh(x * 1.7 + z * 9.3), s);
    for (let x = -7 + 0.125; x < 7; x += 0.25) { for (let z = pz0 - 0.125; z > hz1 - 0.2; z -= 0.25) { if (Math.abs(x) < AX && z > AZ) continue; grassAt(x, z, 0.25); } for (let z = pz1 + 0.125; z < 4.3; z += 0.25) grassAt(x, z, 0.25); }
    for (let x = -22 + 0.25; x < 22; x += 0.5) { for (let z = pz0 - 0.25; z > hz1 - 0.4; z -= 0.5) if (Math.abs(x) > 7) grassAt(x, z, 0.5); for (let z = pz1 + 0.25; z < 5.6; z += 0.5) if (Math.abs(x) > 7 || z > 4.3) grassAt(x, z, 0.5); }
    V.add('#2e2c2c', 0, -0.06, (pz0 + pz1) / 2, 44, 0.085, pz1 - pz0);   // grout under the flags
    for (let r = 0; r < 4; r++) for (let x = -22 + (r % 2) * 0.15; x < 22; x += 0.3) V.add(pick(PAVE, hh(x * 5.3 + r * 9.1)), x, -0.04, pz0 + 0.15 + r * 0.3, 0.284, 0.076 + 0.012 * hh(x * 3.9 + r * 2.3), 0.284);
    for (let x = -22; x < 22; x += 0.6) { const c = pick(['#8a8680', '#7d7974', '#928d86'], hh(x * 2.1)); V.add(c, x + 0.3, -0.04, pz1 + 0.04, 0.59, 0.11, 0.08); if (Math.abs(x + 0.3) > AX) V.add(c, x + 0.3, -0.04, pz0 - 0.04, 0.59, 0.11, 0.08); }   // path edging
    V.add('#35292a', 0, -0.06, (AZ + pz0) / 2, 2 * AX, 0.082, pz0 - AZ);   // mortar under the bricks
    for (let r = 0; r < 8; r++) { const dz = (pz0 - AZ) / 8, z = AZ + (r + 0.5) * dz; for (let x = -AX + (r % 2 ? 0.1 : 0.2); x < AX + 0.1; x += 0.2) { const x0 = Math.max(-AX, x - 0.1), x1 = Math.min(AX, x + 0.1); if (x1 - x0 < 0.03) continue; V.add(pick(BRICK, hh(x * 6.7 + r * 3.3)), (x0 + x1) / 2, -0.04, z, x1 - x0 - 0.012, 0.07 + 0.008 * hh(x * 2.7 + r), dz - 0.012); } }
    for (let x = -AX; x < AX; x += 0.425) V.add(pick(['#8a8680', '#7d7974'], hh(x * 3.1)), x + 0.2125, -0.04, AZ - 0.04, 0.415, 0.105, 0.08);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) V.add('#7d7974', s * (AX + 0.04), -0.04, AZ + 0.2 + i * 0.43, 0.08, 0.105, 0.42);
    // grass tufts, small flowers, fallen leaves (amber accent) on the grass, the path and the apron
    const AUTUMN = ['#c8862c', '#b86a26', '#d89a3a', '#a85a22'];
    for (let i = 0; i < 420; i++) { const x = -6.5 + 13 * hh(i * 1.9), z = hh(i * 3.3) < 0.4 ? hz1 + 0.15 + (pz0 - hz1 - 0.3) * hh(i * 5.1) : pz1 + 0.15 + 2.6 * hh(i * 5.1); if (Math.abs(x) < AX + 0.1 && z > AZ - 0.1 && z < pz0) continue;
      if (hh(i * 7.7) < 0.12) V.add(pick(['#f2ecd8', '#f0d890', '#e8e4f2'], hh(i * 4.1)), x, 0.07, z, 0.04, 0.05, 0.04); else V.add(pick(['#4a8246', '#56904c', '#3f7440'], hh(i * 2.3)), x, 0.02, z, 0.035, 0.1 + 0.08 * hh(i * 6.1), 0.035); }
    for (let i = 0; i < 190; i++) { const near = hh(i * 2.7) < 0.55, x = near ? P.tree[0] - 0.5 + 2.4 * (hh(i * 1.3) - 0.5) : -5 + 10 * hh(i * 1.3), z = near ? -0.9 + 2.2 * hh(i * 4.9) : -1.4 + 4.4 * hh(i * 4.9), onPath = z > pz0 && z < pz1, onApron = Math.abs(x) < AX && z > AZ && z <= pz0;
      V.add(pick(AUTUMN, hh(i * 8.3)), x, onPath ? 0.045 : onApron ? 0.036 : 0.068, z, 0.05 + 0.03 * hh(i), 0.012, 0.045 + 0.03 * hh(i * 3)); }
    // planting bed on the path's near edge: low clumps with a few flowers (tops under 0.4: lens foreground, never over a face)
    const HEDGE = ['#1f4a2e', '#265635', '#1a3f28', '#2e6340', '#234f33'], BED = ['#2c6038', '#357042', '#255232', '#3e7c4a'], [bz0, bz1] = P.bed;
    for (let x = -6; x < 6; x += 0.09) { const k = 0.5 + 0.5 * Math.sin(x * 2.3 + 1.1) * Math.sin(x * 0.77 + 0.4);
      for (let q = 0; q < 3; q++) { const n = 1 + Math.floor((k * 2.2 + hh(x * 9.7 + q * 3.3) * 1.3) * (q === 1 ? 1 : 0.7));
        for (let r = 0; r < n; r++) V.add(r === n - 1 ? pick(['#3e7c4a', '#48884f', '#357042'], hh(x * 5.9 + q)) : pick(BED, hh(x * 3.1 + r * 5.7 + q)), x, 0.04 + r * 0.085, bz0 + 0.05 + q * 0.105 + 0.02 * (hh(x * 7.1 + r + q) - 0.5), 0.092, 0.09, 0.11);
        if (q === 1 && hh(x * 13.3) < 0.16) V.add(pick(['#d8c9a0', '#d8a868', '#c89aa4'], hh(x * 6.1)), x, 0.04 + n * 0.085, bz0 + 0.16, 0.034, 0.034, 0.034); } }

    // ---- hedge (open behind the bench), iron rail on a stone kerb along the sidewalk
    for (let x = -18 + 0.075; x < 18; x += 0.15) { if (x > gp0 && x < gp1) continue; for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const j = hh(x * 3.7 + r * 5.1 + q * 1.3);
      V.add(pick(HEDGE, hh(x * 2.9 + r * 7.7 + q)), x, r * 0.13, hz1 - 0.075 - q * 0.15 + (q ? -0.04 : 0.04) * j, 0.155, 0.135 + (r === 2 ? 0.07 * j : 0), 0.16); } }
    const STONE = ['#7c7872', '#888480', '#706c68', '#94908a'];
    const rz = hz0 - 0.08; for (let x = -18; x < 18; x += 0.5) V.add(pick(STONE, hh(x * 1.7)), x + 0.25, 0, rz, 0.495, 0.1 + 0.01 * hh(x), 0.12);
    V.add(IRON, 0, P.rail - 0.035, rz, 36, 0.035, 0.04); V.add(IRON, 0, 0.17, rz, 36, 0.03, 0.035);
    for (let x = -18; x < 18; x += 0.16) V.add(IRON, x, 0.1, rz, 0.026, P.rail - 0.05, 0.026);
    for (let x = -18; x < 18; x += 1.92) { V.add(IRON2, x, 0.1, rz, 0.07, P.rail + 0.02, 0.07); V.add(IRON2, x, P.rail + 0.12, rz, 0.1, 0.05, 0.1); }

    // ---- bench: wooden slats in short lengths (tone jitter), cast-iron ends, armrests
    const B = P.bench, [bx0, bx1] = B.x, [bq0, bq1] = B.z, WOOD = ['#7a5234', '#84593a', '#6e4a30', '#8c6040', '#74502f'], sl = (bx1 - bx0) / 6;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) V.add(pick(WOOD, hh(i * 7.3 + j * 3.1)), bx0 + (j + 0.5) * sl, B.seatH - 0.04, bq0 + 0.06 + i * 0.112, sl - 0.004, 0.04, 0.1);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) V.add(pick(WOOD, hh(i * 5.3 + j * 9.1 + 4)), bx0 + (j + 0.5) * sl, B.seatH + 0.09 + i * 0.115, bq0 - 0.012 - i * 0.012, sl - 0.004, 0.092, 0.036);
    for (const ex of [bx0 + 0.035, 0, bx1 - 0.035]) { V.add(IRON, ex, 0, bq1 - 0.045, 0.05, B.seatH - 0.04, 0.05); V.add(IRON, ex, 0, bq0 - 0.045, 0.05, B.backTop - 0.005, 0.045); V.add(IRON, ex, B.seatH - 0.075, (bq0 + bq1) / 2 - 0.02, 0.045, 0.035, bq1 - bq0 + 0.04);
      if (ex) { V.add(IRON, ex, B.seatH + 0.125, (bq0 + bq1) / 2, 0.06, 0.03, bq1 - bq0 + 0.06); V.add(IRON, ex, B.seatH, bq1 - 0.03, 0.04, 0.13, 0.04); V.add(IRON, ex, 0, bq1 - 0.045, 0.09, 0.03, 0.09); } }
    // a to-go cup on the seat end, litter bin, a can by the bin (small story clutter)
    V.add('#e8e2d4', 0.585, B.seatH, -0.19, 0.05, 0.08, 0.05); V.add('#b8804a', 0.585, B.seatH + 0.022, -0.19, 0.056, 0.03, 0.056); V.add('#3a2a22', 0.585, B.seatH + 0.08, -0.19, 0.058, 0.012, 0.058);
    const [bnx, , bnz] = P.bin; V.add('#1a2420', bnx, 0.03, bnz, 0.2, 0.4, 0.2); V.add(IRON, bnx, 0, bnz, 0.08, 0.05, 0.08); V.add(IRON2, bnx, 0.42, bnz, 0.28, 0.035, 0.28);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const o = -0.09 + i * 0.06, c = pick(['#2e5a44', '#356650', '#28503c'], hh(i * 3.7 + s)); V.add(c, bnx + o, 0.05, bnz + s * 0.11, 0.05, 0.37, 0.02); V.add(c, bnx + s * 0.11, 0.05, bnz + o, 0.02, 0.37, 0.05); }
    V.add('#c8423a', bnx + 0.22, 0.036, bnz + 0.28, 0.09, 0.045, 0.045); V.add('#d8d4cc', bnx + 0.268, 0.04, bnz + 0.28, 0.008, 0.037, 0.037);

    // ---- the bench lamp: iron post, stepped swan-neck arm, lantern (amber lens), glow, pool of light, soft shaft, moths
    const LP = P.lamp, [lpx, , lpz] = LP.post, [lhx, lhy, lhz] = LP.head, top = lhy + 0.3;
    V.add(IRON, lpx, 0, lpz, 0.17, 0.12, 0.17); V.add(IRON2, lpx, 0.12, lpz, 0.12, 0.1, 0.12); V.add(IRON, lpx, 0.22, lpz, 0.06, top - 0.22, 0.06); V.add(IRON2, lpx, 0.7, lpz, 0.085, 0.04, 0.085); V.add(IRON2, lpx, top - 0.02, lpz, 0.09, 0.06, 0.09);
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, ax = lpx + (lhx - lpx) * u, az = lpz + (lhz - lpz) * u; V.add(IRON, ax, top + 0.11 * Math.sin(u * Math.PI) - 0.01, az, Math.abs(lhx - lpx) / 6 + 0.012, 0.045, 0.045); }
    V.add(IRON, lhx, lhy + 0.17, lhz, 0.026, top - lhy - 0.15, 0.026); V.add(IRON, lhx, lhy + 0.1, lhz, 0.25, 0.045, 0.25); V.add(IRON2, lhx, lhy + 0.145, lhz, 0.14, 0.04, 0.14); V.add(IRON, lhx, lhy - 0.115, lhz, 0.17, 0.035, 0.17);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) V.add(IRON, lhx + sx * 0.08, lhy - 0.08, lhz + sz * 0.08, 0.018, 0.18, 0.018);
    const lens = bx(basic('#f29a3c', 1), lhx - 0.075, lhx + 0.075, lhy - 0.08, lhy + 0.1, lhz - 0.075, lhz + 0.075);
    glow(lhx, lhy + 0.01, lhz, 0.9, '#ff8a2a', 0.5); const shaft = glow(lhx + 0.1, lhy * 0.5, lhz - 0.02, 1.7, '#ff9a40', 0.085, lhy * 1.15);
    const lampPool = pool(lhx + 0.3, 0.085, lhz + 0.5, 4.2, '#ff9c44', 0.2); streak(lhx + 0.3, 0.09, lhz + 0.35, 1.0, 2.2, '#ffa050', 0.5);
    const moths = [0, 1, 2, 3, 4].map((i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial(addM('#ffe2b0', radialT, 0.8))); sp.scale.set(0.035, 0.035, 1); sp.renderOrder = 4; grp.add(sp); return sp; });

    // ---- voxel trees: stacked bark blocks, a grid-snapped leaf shell (dark below, light on top, a few amber leaves)
    const LEAF = ['#1d4426', '#24512c', '#2c5f32', '#356c38', '#3f7a3e', '#4a8844'], BARK = ['#3e3028', '#48382e', '#352a24'];
    function leaves(cx, cy, cz, rx, ry, g, sd) { const nx = Math.ceil(rx / g) + 1, ny = Math.ceil(ry / g) + 1;
      for (let ix = -nx; ix <= nx; ix++) for (let iy = -ny; iy <= ny; iy++) for (let iz = -nx; iz <= nx; iz++) { const x = ix * g, y = iy * g, z = iz * g, d = Math.hypot(x / rx, y / ry, z / rx), q = sd + ix * 7.13 + iy * 13.37 + iz * 3.71;
        if (d > 1 + 0.2 * (hh(q) - 0.5) || d < 0.45 || hh(q + 1) < 0.1) continue;
        V.add(hh(q + 2) < 0.045 ? pick(AUTUMN, hh(q + 3)) : LEAF[clamp(Math.floor((y / ry * 0.5 + 0.5) * 3.4 + hh(q + 4) * 2.6), 0, 5)], cx + x, cy + y - g / 2, cz + z, g, g, g); } }
    for (const [tx, tz, s] of P.trees) { const sd = tx * 3.3 + tz * 7.1;
      for (let i = 0; i < 7; i++) V.add(pick(BARK, hh(sd + i * 1.7)), tx + 0.025 * s * Math.sin(i * 1.3 + sd), i * 0.19 * s, tz + 0.025 * s * Math.cos(i * 1.7 + sd), (0.2 - 0.012 * i) * s, 0.195 * s, (0.2 - 0.012 * i) * s);
      for (let i = 0; i < 3; i++) { const a = sd + i * 2.1; V.add(BARK[i % 3], tx + Math.cos(a) * 0.14 * s, 1.18 * s + i * 0.09 * s, tz + Math.sin(a) * 0.14 * s, 0.09 * s, 0.3 * s, 0.09 * s); V.add(BARK[i % 3], tx + Math.cos(a) * 0.11 * s, 0, tz + Math.sin(a) * 0.11 * s, 0.1 * s, 0.1 * s, 0.1 * s); }
      leaves(tx, 1.77 * s, tz, 0.78 * s, 0.6 * s, 0.165 * s, sd); }
    leaves(1.3, 2.16, 2.2, 0.62, 0.42, 0.15, 77.7); leaves(1.95, 2.36, 2.3, 0.6, 0.45, 0.17, 91.3);   // a bough of the near tree over the lens side of the path (top-right frame for wides)

    // ---- street: sidewalks, kerbs, asphalt, paint, zebra crossing
    const [wz0, wz1] = P.walk, [sz0, sz1] = P.street, [fz0, fz1] = P.farWalk, SIDE = ['#6a6e78', '#5f636d', '#747882', '#585c66', '#7c808a'], ASPH = ['#2a2d36', '#262932', '#2f323c', '#23262e'], KERB = ['#8a8c94', '#7e8088', '#94969e'], PAINT = '#c9c7bd';
    const flags = (K, z0, z1, top) => { const n = Math.round((z1 - z0) / 0.3), dz = (z1 - z0) / n; for (let r = 0; r < n; r++) for (let x = -24 + (r % 2) * 0.15; x < 24; x += 0.3) K.add(pick(SIDE, hh(x * 4.7 + r * 8.3 + z0)), x, -0.06, z0 + (r + 0.5) * dz, 0.288, top + 0.06 + 0.01 * hh(x * 2.9 + r * 6.1), dz - 0.012); K.add('#30323a', 0, -0.06, (z0 + z1) / 2, 48, top + 0.052, z1 - z0); };
    flags(V, wz0, rz - 0.06, 0.09); flags(C, fz0, fz1, 0.09);
    for (let x = -24; x < 24; x += 0.6) { C.add(pick(KERB, hh(x * 3.3)), x + 0.3, -0.06, wz0 - 0.04, 0.59, 0.165, 0.08); C.add(pick(KERB, hh(x * 5.9)), x + 0.3, -0.06, fz1 + 0.04, 0.59, 0.165, 0.08); }
    const a0 = fz1 + 0.08, a1 = wz0 - 0.08, an = 9, adz = (a1 - a0) / an;
    for (let r = 0; r < an; r++) for (let x = -24; x < 24; x += 0.4) C.add(pick(ASPH, hh(x * 3.7 + r * 5.9)), x + 0.2, -0.1, a0 + (r + 0.5) * adz, 0.4, 0.1 + 0.006 * hh(x * 7.1 + r * 1.3), adz);
    const mid = (a0 + a1) / 2, [cx0, cx1] = P.crossing;
    for (let x = -24; x < 24; x += 1.4) { if (x + 0.7 > cx0 - 0.9 && x < cx1 + 0.5) continue; C.add(PAINT, x + 0.35, 0.004, mid, 0.7, 0.013, 0.07); }
    for (let z = a0 + 0.18; z < a1 - 0.3; z += 0.42) C.add(PAINT, (cx0 + cx1) / 2, 0.004, z + 0.12, cx1 - cx0, 0.013, 0.24);
    C.add(PAINT, cx0 - 0.4, 0.004, (mid + a1) / 2, 0.09, 0.013, a1 - mid - 0.1); C.add(PAINT, cx1 + 0.4, 0.004, (a0 + mid) / 2, 0.09, 0.013, mid - a0 - 0.1);
    for (const [dx, dz] of [[-3.2, -3.9], [1.4, -5.3], [6.3, -4.4], [-7.5, -5.6]]) { C.add('#3a3d46', dx, 0.002, dz, 0.42, 0.012, 0.42); C.add('#1c1e24', dx, 0.004, dz, 0.3, 0.012, 0.3); }   // drain covers

    // ---- street lamps (sodium) along both sidewalks, traffic light at the crossing
    const SOD = '#ff9d42';
    const slamps = [[-2.45, wz0 + 0.2, 1], [4.7, wz0 + 0.2, 1], [-8.2, wz0 + 0.2, 1], [11.2, wz0 + 0.2, 1], [-14.5, wz0 + 0.2, 1], [1.5, fz1 - 0.2, -1], [-4.7, fz1 - 0.2, -1], [7.8, fz1 - 0.2, -1], [-11, fz1 - 0.2, -1], [14, fz1 - 0.2, -1]];
    for (const [x, z, s] of slamps) { const H = 2.1, hz = z - s * 0.42;
      C.add(IRON2, x, 0.09, z, 0.13, 0.16, 0.13); C.add(IRON, x, 0.25, z, 0.065, H - 0.25, 0.065); C.add(IRON, x, H, (z + hz) / 2, 0.05, 0.05, 0.47); C.add(IRON2, x, H - 0.035, hz, 0.2, 0.05, 0.26);
      litA.add('#ffbe6e', x, H - 0.065, hz, 0.14, 0.03, 0.2); glow(x, H - 0.08, hz, 0.8, SOD, 0.5); pool(x, 0.115, hz + s * 0.2, 2.6, SOD, 0.16); if (s > 0) streak(x, 0.115, wz0, 0.34, 0.8, SOD, 0.45); else streak(x, 0.03, hz - 0.2, 0.34, 2.6, SOD, 0.5); }
    const [sgx, , sgz] = P.signal, SG = '#14181a';
    C.add(IRON2, sgx, 0.09, sgz, 0.11, 0.14, 0.11); C.add(IRON, sgx, 0.23, sgz, 0.06, 1.42, 0.06); C.add(SG, sgx, 1.2, sgz + 0.085, 0.15, 0.43, 0.11); C.add(SG, sgx, 1.63, sgz + 0.09, 0.19, 0.025, 0.16); C.add(SG, sgx, 1.2, sgz - 0.085, 0.15, 0.43, 0.11);
    const sig = ['#ff3a2a', '#ffb22a', '#38e07a'].map((c, i) => ({ c, y: 1.555 - i * 0.135, m: bx(basic(c, 0.1), sgx - 0.045, sgx + 0.045, 1.51 - i * 0.135, 1.6 - i * 0.135, sgz + 0.14, sgz + 0.152) }));
    const sigGlow = glow(sgx, 1.555, sgz + 0.19, 0.4, '#ff3a2a', 0.55);
    C.add(SG, sgx, 0.82, sgz + 0.08, 0.13, 0.2, 0.09); const ped = bx(basic('#ff5a3a', 0.8), sgx - 0.04, sgx + 0.04, 0.87, 0.97, sgz + 0.125, sgz + 0.135);
    streak(sgx, 0.115, sgz + 0.2, 0.22, 0.5, '#ff3a2a', 0.5);

    // ---- cars: chunky voxel saloons (two-tone body, cabin, dark glass, wheels, lamps)
    function car(K, D, Lk, x, z, dir, hex, lit) { const L = 0.84, W = 0.36, c = tones(hex), cab = x - dir * 0.09;
      K.add(c[2], x, 0.12, z, 2 * L, 0.27, 2 * W); K.add(c[3], x, 0.39, z, 2 * L - 0.05, 0.06, 2 * W - 0.02); K.add(c[1], cab, 0.45, z, 2 * L * 0.56, 0.24, 2 * W - 0.07); K.add(c[4], cab, 0.69, z, 2 * L * 0.5, 0.035, 2 * W - 0.12);
      for (const s of [-1, 1]) { D.add('#243250', cab, 0.48, z + s * (W - 0.03), 2 * L * 0.5, 0.17, 0.014); K.add(c[1], cab + 0.02, 0.46, z + s * (W - 0.026), 0.045, 0.2, 0.02); K.add(c[4], x, 0.3, z + s * (W + 0.004), 2 * L - 0.3, 0.025, 0.012); D.add('#1e2a44', cab + s * L * 0.565, 0.48, z, 0.014, 0.17, 2 * W - 0.16); K.add('#15161a', x + s * (L + 0.012), 0.1, z, 0.045, 0.1, 2 * W + 0.02);
        for (const wx of [x - L * 0.6, x + L * 0.6]) { K.add('#0e0f12', wx, 0, z + s * (W - 0.02), 0.28, 0.28, 0.1); K.add('#8a8c92', wx, 0.09, z + s * (W + 0.034), 0.1, 0.1, 0.012); }
        if (lit) { Lk.add('#fff0c8', x + dir * (L + 0.005), 0.25, z + s * W * 0.62, 0.02, 0.08, 0.14); Lk.add('#ff3a30', x - dir * (L + 0.005), 0.27, z + s * W * 0.62, 0.02, 0.07, 0.13); }
        else { K.add('#b8b4a6', x + dir * (L + 0.005), 0.25, z + s * W * 0.62, 0.02, 0.08, 0.14); K.add('#8a2622', x - dir * (L + 0.005), 0.27, z + s * W * 0.62, 0.02, 0.07, 0.13); } } }
    for (const [x, z, dir, c] of P.cars) car(C, dim, litA, x, z, dir, c, false);
    const mover = new THREE.Group(); grp.add(mover); const MK = kit(mover, G, false), MG = glowKit(mover, G), mz = a0 + 1.45; car(MK, MG, MG, 0, mz, 1, '#56627a', true); MK.done(); MG.done();
    const hl = [-1, 1].map((s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial(addM('#fff0cc', radialT, 0.7))); sp.scale.set(0.5, 0.5, 1); sp.position.set(0.86, G + 0.3, mz + s * 0.22); sp.renderOrder = 3; mover.add(sp); return sp; });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(addM('#fff0cc', poolT, 0.18))); beam.position.set(2.1, G + 0.03, mz); beam.renderOrder = 1; mover.add(beam);

    // ---- the city: voxel facades (blocks 0.2 / 0.25 / 0.4 m with tone + depth jitter), recessed panes, shops on the front row, roof clutter
    const WALLS = ['#6b4038', '#4f5868', '#7d6c58', '#3f5560', '#5a4458', '#857a6c', '#44506a', '#6a5a4a'], FARW = ['#3c4666', '#465070', '#343e5c', '#4a4a6c', '#3a5068'];
    const WARM = ['#ffc266', '#ffb04a', '#ffd084', '#f29c3e', '#ffdca4'], SIGNC = ['#ffb040', '#ff7a5a', '#ffe2b0', '#ffa030', '#58d8c8', '#ff8a4a'], GLASS = ['#1a2238', '#202a44', '#161d30'];
    const AWN = [['#7a2e2e', '#c8bfa8'], ['#2e4a6a', '#c8c2b0'], ['#3a5a44', '#c8c0a4'], ['#8a5a2a', '#d0c4a4']], SZ = P.shopZ;
    const blk = (T, cx, y, zf, bs, sd) => C.add(pick(T, hh(cx * 13.1 + y * 7.7 + sd)), cx, y, zf - 0.1 + 0.05 * (hh(cx * 3.7 + y * 1.9 + sd) - 0.5), bs, bs, 0.2);
    /** a window: lit always (r < pA), lit in the evening only (r < pA + pB), else dark glass; split = two sashes; some lit ones have a half-drawn blind */
    const pane = (x, y, z, w, h, r, pA, pB, split) => { const K = r < pA ? litA : r < pA + pB ? litB : dim, q = hh(r * 13.7 + 2);
      const c = K === dim ? pick(GLASS, q) : shade(q < 0.07 ? '#9cc0ff' : pick(WARM, hh(r * 91.7)), 0.6 + 0.3 * hh(r * 7.1));
      if (split) for (const s of [-1, 1]) K.add(c, x + s * w * 0.26, y, z, w * 0.46, h, 0.03); else K.add(c, x, y, z, w, h, 0.03);
      if (K !== dim && hh(r * 33.1) < 0.4) K.add(shade(c, 0.5), x, y + h * 0.55, z + 0.02, w, h * 0.45, 0.012); };
    const roofStuff = (x0, w, h, zf, sd) => { const r = hh(sd * 4.4), x = x0 + w * (0.25 + 0.5 * hh(sd * 6.6)), z = zf - 0.7;
      if (r < 0.3) { C.add('#5a4a40', x, h + 0.3, z, 0.42, 0.42, 0.42); C.add('#4a3c34', x, h + 0.72, z, 0.48, 0.05, 0.48); for (const s of [-1, 1]) for (const q of [-1, 1]) C.add(IRON, x + s * 0.17, h, z + q * 0.17, 0.03, 0.3, 0.03); }   // water tank
      else if (r < 0.55) { C.add('#5a5e68', x, h, z, 0.5, 0.26, 0.36); C.add('#3c4048', x, h + 0.26, z, 0.3, 0.03, 0.3); }   // AC unit
      else if (r < 0.75) { C.add(IRON, x, h, z, 0.03, 0.85, 0.03); for (let i = 0; i < 3; i++) C.add(IRON, x, h + 0.45 + i * 0.13, z, 0.34 - i * 0.08, 0.02, 0.02); }   // aerial
      if (hh(sd * 8.8) < 0.45) { const cxx = x0 + w * (0.15 + 0.7 * hh(sd * 2.2)); C.add('#5c4038', cxx, h, zf - 0.5, 0.22, 0.36, 0.22); C.add('#44302a', cxx, h + 0.36, zf - 0.5, 0.26, 0.04, 0.26); } };   // chimney
    /** front row: a shop (lit glass with goods and a door, or a rolled shutter) under 1..3 floors of flats */
    function shop(x0, nb, floors, sd) { const bs = 0.2, w = nb * bs, T = tones(pick(WALLS, hh(sd * 1.31))), h = 1.2 + floors * 0.8, rows = Math.round(h / bs), open = hh(sd * 3.3) > 0.2, zf = SZ, xc = x0 + w / 2;
      const nW = Math.floor(nb / 4), st = Math.floor((nb - (nW * 4 - 2)) / 2), sc = pick(SIGNC, hh(sd * 5.3)), PL = tones(shade(T[2], 0.62));
      C.add(T[0], xc, 0, zf - 1.5, w, h - 0.01, 2.5);   // body behind the facade blocks
      for (let r = 0; r < rows; r++) for (let c = 0; c < nb; c++) { const cx = x0 + (c + 0.5) * bs, y = r * bs;
        if (r >= 1 && r <= 4 && c >= 1 && c <= nb - 2) continue;   // the shop opening
        if (r >= 6) { const fr = (r - 6) % 4, k = c - st; if ((fr === 1 || fr === 2) && k >= 0 && k % 4 < 2 && Math.floor(k / 4) < nW) continue; }
        blk(r === 0 ? PL : r === 5 ? ['#1e2028', '#23252e', '#1a1c24'] : T, cx, y, zf, bs, sd); }
      for (let f = 0; f < floors; f++) for (let i = 0; i < nW; i++) { const wx = x0 + (st + 4 * i + 1) * bs, wy = 1.2 + f * 0.8 + 0.2; pane(wx, wy, zf - 0.22, 0.4, 0.4, hh(sd * 3.1 + f * 7.3 + i * 1.9), 0.3, 0.28, true); C.add(T[4], wx, wy - 0.045, zf + 0.02, 0.47, 0.045, 0.09); }
      C.add(T[4], xc, h, zf - 0.11, w + 0.05, 0.08, 0.3); C.add(T[3], xc, h - 0.0, zf - 1.5, w, 0.03, 2.5); roofStuff(x0, w, h, zf, sd);
      if (open) { const dc = hh(sd * 7.1) < 0.5 ? 1 : nb - 3;
        for (let c = 1; c <= nb - 2; c++) for (let r = 1; r <= 4; r++) { const cx = x0 + (c + 0.5) * bs, y = r * bs, q = hh(sd * 2.3 + c * 5.1 + r * 9.7), door = c === dc || c === dc + 1;
          const k = door ? (r === 4 ? 0.8 : 0.42) : (r <= 2 && q < (r === 1 ? 0.6 : 0.4) ? 0.26 + 0.2 * hh(q * 31) : 0.62 + 0.28 * hh(q * 17));
          litA.add(shade(pick(WARM, hh(q * 53 + sd)), k), cx, y, zf - 0.22, bs, bs, 0.03); }
        for (let c = 1; c <= nb - 1; c++) if (c === dc || c === dc + 2 || ((c - 1) % 3 === 0 && c !== dc + 1)) C.add('#221e1e', x0 + c * bs, 0.2, zf - 0.12, 0.035, 0.8, 0.05);
        C.add('#221e1e', x0 + (dc + 1) * bs, 0.96, zf - 0.12, 0.44, 0.04, 0.05); litA.add('#ffd89a', x0 + (dc + 1) * bs + 0.12, 0.56, zf - 0.09, 0.02, 0.1, 0.02);   // door head, handle
        const n = 3 + Math.floor(hh(sd * 9.1) * 4), sw = w * 0.56 / n; for (let i = 0; i < n; i++) litA.add(shade(sc, 0.8), x0 + w * 0.22 + (i + 0.5) * sw, 1.055, zf + 0.035, sw * (hh(sd + i * 3.7) < 0.3 ? 0.4 : 0.74), 0.09, 0.02);
        if (hh(sd * 6.1) < 0.5) { const [a, b] = pick(AWN, hh(sd * 2.7)); for (let c = 0; c < nb; c++) { const cx = x0 + (c + 0.5) * bs, col = c % 2 ? a : b; C.add(col, cx, 0.95, zf + 0.11, bs, 0.05, 0.22); C.add(shade(col, 0.86), cx, 0.88, zf + 0.33, bs, 0.05, 0.22); C.add(shade(col, 0.74), cx, 0.8, zf + 0.445, bs, 0.085, 0.02); } }
        else if (hh(sd * 4.9) < 0.6) { const sx = x0 + (hh(sd) < 0.5 ? 0.12 : w - 0.12); C.add(IRON, sx, 1.62, zf + 0.14, 0.03, 0.03, 0.28); litA.add(shade(sc, 0.85), sx, 1.3, zf + 0.2, 0.05, 0.3, 0.2); }   // blade sign
        glow(xc, 0.62, zf + 0.3, w * 1.7, '#ff9a40', 0.2, 1.7); pool(xc, 0.115, zf + 0.55, w * 1.5, '#ffa850', 0.24, 1.7); streak(xc, 0.03, a0 - 0.3, w * 0.5, 3.0, '#ffb060', 0.42); streak(xc, 0.115, zf + 0.1, w * 0.6, 0.9, '#ffb060', 0.35); }
      else { for (let c = 1; c <= nb - 2; c++) for (let r = 1; r <= 4; r++) C.add(r % 2 ? '#474b56' : '#3d414b', x0 + (c + 0.5) * bs, r * bs, zf - 0.13, bs, bs, 0.06); C.add('#2a2c34', xc, 0.2, zf - 0.09, w - 2 * bs, 0.05, 0.05); } }
    /** second row: taller blocks of flats (0.25 m blocks, slot windows) */
    function flats(x0, nb, floors, sd) { const bs = 0.25, w = nb * bs, T = tones(pick(WALLS, hh(sd * 1.31 + 3))), rows = floors * 3 + 1, h = rows * bs, zf = SZ - 2.75 - 0.5 * Math.floor(hh(sd * 5.7) * 3) * 0.5, xc = x0 + w / 2;
      C.add(T[0], xc, 0, zf - 1.45, w, h - 0.01, 2.4);
      for (let r = 6; r < rows; r++) for (let c = 0; c < nb; c++) { const cx = x0 + (c + 0.5) * bs; if (r % 3 === 1 && r < rows - 1 && c % 3 === 1) { pane(cx, r * bs, zf - 0.22, 0.25, 0.5, hh(sd * 3.1 + r * 7.3 + c * 1.9), 0.2, 0.22, false); continue; } if (r % 3 === 2 && r < rows - 1 && c % 3 === 1) continue; blk(T, cx, r * bs, zf, bs, sd); }
      C.add(T[4], xc, h, zf - 0.11, w + 0.06, 0.09, 0.3); C.add(T[3], xc, h, zf - 1.45, w, 0.03, 2.4); roofStuff(x0, w, h, zf, sd + 50); }
    /** far row: hazy towers (0.4 m blocks, single-block windows) */
    function tower(x0, nb, rows, sd) { const bs = 0.4, w = nb * bs, T = tones(pick(FARW, hh(sd * 1.31 + 7))), h = rows * bs, zf = -15.6 - 2.4 * hh(sd * 5.7), xc = x0 + w / 2;
      C.add(T[0], xc, 0, zf - 1.65, w, h - 0.01, 2.8);
      for (let r = 5; r < rows; r++) for (let c = 0; c < nb; c++) { const cx = x0 + (c + 0.5) * bs; if (r % 2 === 1 && c % 2 === 1 && r < rows - 1 && c < nb - 1) { pane(cx, r * bs + 0.04, zf - 0.22, 0.3, 0.32, hh(sd * 3.1 + r * 7.3 + c * 1.9), 0.17, 0.16, false); continue; } blk(T, cx, r * bs, zf, bs, sd); }
      C.add(T[4], xc, h, zf - 0.11, w + 0.08, 0.12, 0.3); if (hh(sd * 3.9) < 0.5) { C.add(IRON, xc, h, zf - 0.8, 0.05, 1.3, 0.05); litA.add('#ff4a3a', xc, h + 1.3, zf - 0.8, 0.09, 0.09, 0.09); } }
    // front row x -17..17: low (1-2 floors) behind the bench so the sky and the moon show, up to 3 floors toward the sides
    let x = -17, sd = 11; while (x < 17) { const nb = 8 + Math.floor(6 * hh(sd * 1.7)), xm = x + nb * 0.1, fl = Math.abs(xm) < 3.8 ? 1 + (hh(sd * 2.9) < 0.4 ? 1 : 0) : 1 + Math.floor(hh(sd * 2.9) * 2.999); shop(x, nb, fl, sd); x += nb * 0.2; sd++; }
    // second row: gaps between some blocks; none in the moon gap; far row likewise
    const row = (xa, xb, fn, gapP, wmin, wvar, hmin, hvar, bs) => { let x = xa; while (x < xb - 1.2) { const nb = Math.min(wmin + Math.floor(wvar * hh(sd * 1.3)), Math.floor((xb - x) / bs)); fn(x, nb, hmin + Math.floor(hvar * hh(sd * 2.1)), sd); x += nb * bs + (hh(sd * 4.7) < gapP ? 0.5 + hh(sd) : 0); sd++; } };
    row(-19, -3.7, flats, 0.35, 9, 7, 5, 4, 0.25); row(-0.8, 19, flats, 0.35, 9, 7, 5, 4, 0.25);
    row(-27, -5.4, tower, 0.6, 6, 4, 15, 12, 0.4); row(-2.0, 27, tower, 0.6, 6, 4, 15, 12, 0.4);
    V.done(); C.done(); litA.done(); litB.done(); dim.done();

    // ---- rain-wet extras (mood.wet): puddles on the path and apron with the lamp in them
    const wetG = new THREE.Group(), pudMats = []; grp.add(wetG);
    for (const [px, pz, sx, sz, y, sd2] of [[0.3, 0.72, 0.62, 0.44, 0.056, 1], [-0.22, 0.28, 0.46, 0.3, 0.056, 2], [-0.85, 0.95, 0.5, 0.36, 0.056, 3], [0.95, 0.3, 0.4, 0.3, 0.056, 4], [0.45, -0.2, 0.42, 0.2, 0.048, 5], [-2.3, 0.7, 0.6, 0.4, 0.056, 6], [2.4, 0.85, 0.55, 0.4, 0.056, 7], [-1.3, -0.35, 0.36, 0.22, 0.048, 8]]) {
      const N = 14, t = canvasTex(N, N, (c) => { c.clearRect(0, 0, N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, d = Math.hypot(u, v) + 0.34 * (hh(i * 3.1 + j * 7.7 + sd2 * 13) - 0.5) + 0.2 * Math.sin(i * 1.3 + sd2) * Math.sin(j * 0.9 + sd2 * 2); if (d > 0.9) continue;
        const lampy = Math.abs(u + 0.1) < 0.15 && Math.abs(v) < 0.6 && d < 0.56 && hh(i * 5.3 + j * 2.9 + sd2) < 0.82; c.fillStyle = lampy ? (hh(i + j * 3 + sd2) < 0.5 ? 'rgba(232,140,62,.92)' : 'rgba(196,108,50,.9)') : d > 0.66 ? 'rgba(64,84,144,.4)' : 'rgba(13,19,46,.84)'; c.fillRect(i, j, 1, 1); } });
      t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); m.position.set(px, G + y, pz); m.renderOrder = 1; wetG.add(m); pudMats.push(m.material); }

    // ---- lights: the lamp (warm key), cool sky fill from the lens side, sodium street lamps, shop spill, dusk sky behind the roofs
    const lamp = light('#ffb060', lhx + 0.06, lhy - 0.14, lhz + 0.12), fill = light('#8098e6', 3.5, 6, 9), duskL = light('#ff9a78', -5, 5, -24), duskF = light('#b89ae0', -2, 7, 7);
    const st1 = light(SOD, -2.45, 1.9, wz0 - 0.2), st2 = light(SOD, 4.7, 1.9, wz0 - 0.2), shopL = light('#ffb878', -3.5, 0.9, SZ + 1.1), shopR = light('#ffb878', 3.8, 0.9, SZ + 1.1);
    const tP = new THREE.Color(), tC = new THREE.Color(), nightP = new THREE.Color(0.17, 0.24, 0.6), duskP = new THREE.Color(0.52, 0.38, 0.54), nightC = new THREE.Color(0.2, 0.28, 0.68), duskC = new THREE.Color(0.5, 0.36, 0.56), fogC = new THREE.Color();
    let skyKey = null;
    return { frame(k2, n, M, t) {
      const key = M.key ?? 0.12, wet = M.wet ?? 0, d = clamp((key - 0.1) / 0.5), nk = 1 - d, late = wet > 0.5 || key < 0.05, fl = 0.975 + 0.025 * Math.sin(t * 13.1) * Math.sin(t * 4.7 + 1);
      const sk = `${d}|${late}`; if (sk !== skyKey) { skyKey = sk; paintSky(d, late); }
      V.tint(tP.copy(nightP).lerp(duskP, d).multiplyScalar(late ? 0.85 : 1), 1 - 0.2 * wet); C.tint(tC.copy(nightC).lerp(duskC, d).multiplyScalar(late ? 0.8 : 1), 1 - 0.28 * wet); MK.tint(tC);
      fogC.set(M.fog ?? '#28325e'); for (const m of sheets) m.material.color.copy(fogC);
      lamp.intensity = 4.6 * k2 * (0.7 + 0.3 * nk) * fl; fill.intensity = k2 * (26 + 30 * d); duskL.intensity = 520 * k2 * d; duskF.intensity = 70 * k2 * d;
      st1.intensity = st2.intensity = 3.2 * k2 * (0.6 + 0.4 * nk); shopL.intensity = shopR.intensity = 2.4 * k2 * (0.6 + 0.4 * nk);
      lens.material.color.set('#f29a3c').multiplyScalar(0.8 + 0.14 * nk);
      litA.mat.color.setScalar(0.82 + 0.18 * nk); if (late) litB.mat.color.setRGB(0.1, 0.12, 0.2); else litB.mat.color.setScalar(0.5 + 0.5 * nk);
      dim.mat.color.setRGB(1 + 2.4 * d, 1 + 1.3 * d, 1 + 1.6 * d);
      for (const [g, a] of glows) g.material.opacity = a * (0.5 + 0.5 * nk) * fl; for (const [g, a] of pools) g.material.opacity = a * (0.4 + 0.6 * nk) * (1 + 0.5 * wet);
      shaft.material.opacity = 0.085 * (0.5 + 0.5 * nk) * (1 + 0.7 * wet);
      for (const [m, a] of streaks) m.material.opacity = a * wet * (0.85 + 0.15 * Math.sin(t * 2.3 + m.position.x)); wetG.visible = wet > 0.02; for (const m of pudMats) m.opacity = wet;
      moths.forEach((m, i) => { const a = t * (1.9 + 0.4 * i) + i * 2.4, r = 0.13 + 0.05 * Math.sin(t * 1.3 + i); m.position.set(lhx + Math.cos(a) * r, G + lhy - 0.02 + 0.09 * Math.sin(a * 1.7 + i), lhz + Math.sin(a) * r); m.material.opacity = 0.75 * (0.5 + 0.5 * nk); });
      // traffic light: green 0-5 s, amber 5-6.5, red 6.5-12 (closed form in t); the pedestrian lamp mirrors it
      const ph = (((t + 8) % 12) + 12) % 12, on = ph < 5 ? 2 : ph < 6.5 ? 1 : 0;
      sig.forEach((s, i) => s.m.material.color.set(s.c).multiplyScalar(i === on ? 1.1 : 0.08)); sigGlow.material.color.set(sig[on].c); sigGlow.position.y = G + sig[on].y; ped.material.color.set(on === 0 ? '#52e08c' : '#ff5a3a').multiplyScalar(0.8);
      // a car passes on the far lane, toward +x, one pass every 16 s (off-frame between passes)
      const cx = -30 + ((((t * 4.2 + 26) % 67) + 67) % 67); mover.position.x = cx; mover.visible = cx < 30;
      for (const h of hl) h.material.opacity = 0.7 * (0.4 + 0.6 * nk); beam.material.opacity = 0.18 * (0.3 + 0.7 * nk) * (1 + wet); } };
  }
  return { makeParkNight };
}
