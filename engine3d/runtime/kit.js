// OC3D kit: the "lowpoly3d" look as code. Real-time three.js scene helpers, deterministic per frame.
// Used by reels/<slug>/scenes3d/<shot>.js:  export async function setup(S, shot) {...}  export function update(S, t, state, f) {...}
// Assets: library/assets/3d/kit (all CC0, Quaternius). Style rules: .claude/skills/style-lowpoly3d/SKILL.md
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export { THREE };
const KIT = '/library/assets/3d/kit';
export const ASSETS = {
  male: `${KIT}/chars/Superhero_Male_FullBody.gltf`, female: `${KIT}/chars/Superhero_Female_FullBody.gltf`,
  anims: `${KIT}/anim/UAL1_Standard.glb`,
  hair: (n) => `${KIT}/hair/${n}.gltf`, nature: (n) => `${KIT}/nature/${n}.gltf`,
  skin: { male: { light: `${KIT}/chars/T_Superhero_Male_Ligh.png`, dark: `${KIT}/chars/T_Superhero_Male_Dark.png` },
    female: { light: `${KIT}/chars/T_Superhero_Female_Light_BaseColor.png`, dark: `${KIT}/chars/T_Superhero_Female_Dark_BaseColor.png` } },
};
const PACKS = { // pack id → folder holding its glTF/GLB files (only glTF/GLB were extracted; see library/assets/3d/README.md)
  'kenney/furniture-kit': ['/library/assets/3d/kenney/furniture-kit/Models/GLTF format', 'glb'],
  'kenney/car-kit': ['/library/assets/3d/kenney/car-kit/Models/GLB format', 'glb'],
  'kenney/city-kit-commercial': ['/library/assets/3d/kenney/city-kit-commercial/Models/GLB format', 'glb'],
  'kenney/city-kit-suburban': ['/library/assets/3d/kenney/city-kit-suburban/Models/GLB format', 'glb'],
  'kenney/city-kit-roads': ['/library/assets/3d/kenney/city-kit-roads/Models/GLB format', 'glb'],
  'kenney/city-kit-industrial': ['/library/assets/3d/kenney/city-kit-industrial/Models/GLB format', 'glb'],
  'quaternius/downtown': ['/library/assets/3d/quaternius/downtown-city-megakit/Exports/glTF (Godot)', 'gltf'],
};
export function assetURL(name) {
  const i = name.lastIndexOf('/'), pack = name.slice(0, i), file = name.slice(i + 1), p = PACKS[pack];
  if (!p) throw new Error(`unknown asset pack "${pack}" (known: ${Object.keys(PACKS).join(', ')})`);
  return encodeURI(`${p[0]}/${file}.${p[1]}`);
}
export const HAIR = ['Hair_SimpleParted', 'Hair_Buzzed', 'Hair_BuzzedFemale', 'Hair_Long', 'Hair_Buns', 'Hair_Beard'];
export const CLIPS = ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Walk_Formal_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Dance_Loop', 'Crouch_Idle_Loop', 'Crouch_Fwd_Loop',
  'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Sitting_Enter', 'Sitting_Exit', 'Interact', 'PickUp_Table', 'Fixing_Kneeling', 'Push_Loop', 'Jump_Start', 'Jump_Loop', 'Jump_Land',
  'Roll', 'Hit_Chest', 'Hit_Head', 'Death01', 'Punch_Jab', 'Punch_Cross', 'Spell_Simple_Enter', 'Spell_Simple_Idle_Loop', 'Spell_Simple_Shoot', 'Spell_Simple_Exit',
  'Swim_Fwd_Loop', 'Swim_Idle_Loop', 'Driving_Loop', 'Idle_Torch_Loop', 'Sword_Idle', 'Sword_Attack', 'Pistol_Idle_Loop', 'Pistol_Aim_Neutral', 'Pistol_Shoot', 'Pistol_Reload'];

// ---------- looks (sky, fog, light, bloom, grade). Override any key: S.look('dusk', { fog: 0.02 }) ----------
export const LOOKS = {
  dusk:   { skyTop: '#6f5f9e', skyHorizon: '#f2c9a0', skyBottom: '#c9a0a8', sun: '#ffd2a0', sunElev: 8, sunAz: 200, sunI: 2.2, hemiSky: '#b8a8e0', hemiGround: '#5a4030', hemiI: 1.2, fog: '#d9b8b0', fogD: 0.011, bloom: [0.45, 0.55, 0.85], exposure: 1.1, grade: { sat: 1.05, lift: '#2a1f3a', gain: '#fff1e0', vignette: 0.28, grain: 0.035 } },
  bloom:  { skyTop: '#4a2f8f', skyHorizon: '#f0a0c8', skyBottom: '#8a5aa0', sun: '#ffc0e0', sunElev: 14, sunAz: 150, sunI: 1.8, hemiSky: '#c090ff', hemiGround: '#40306a', hemiI: 1.6, fog: '#c890d0', fogD: 0.012, bloom: [0.5, 0.6, 0.82], exposure: 1.2, grade: { sat: 1.18, lift: '#24103a', gain: '#ffe8f4', vignette: 0.3, grain: 0.035 } },
  day:    { skyTop: '#86aef0', skyHorizon: '#f6d6b8', skyBottom: '#d8e0c0', sun: '#fff0d8', sunElev: 28, sunAz: 120, sunI: 2.8, hemiSky: '#bcd4ff', hemiGround: '#6a7a40', hemiI: 1.2, fog: '#e8dcc8', fogD: 0.007, bloom: [0.35, 0.5, 0.9], exposure: 1.1, grade: { sat: 1.08, lift: '#1a2030', gain: '#fffaf0', vignette: 0.22, grain: 0.03 } },
  golden: { skyTop: '#a8b8e8', skyHorizon: '#ffd09a', skyBottom: '#e8c090', sun: '#ffc070', sunElev: 10, sunAz: 35, sunI: 3.0, hemiSky: '#ffd8b0', hemiGround: '#604a30', hemiI: 1.1, fog: '#f0c890', fogD: 0.009, bloom: [0.45, 0.6, 0.85], exposure: 1.1, grade: { sat: 1.06, lift: '#2a1a10', gain: '#fff0d8', vignette: 0.3, grain: 0.035 } },
  night:  { skyTop: '#0a1430', skyHorizon: '#3a3a78', skyBottom: '#1a1a3a', sun: '#8fa8ff', sunElev: 30, sunAz: 60, sunI: 0.6, hemiSky: '#4050a0', hemiGround: '#101020', hemiI: 0.5, fog: '#2a2a58', fogD: 0.03, bloom: [0.9, 0.6, 0.6], exposure: 1.1, grade: { sat: 0.95, lift: '#0a0a20', gain: '#dce4ff', vignette: 0.4, grain: 0.05, posterize: 48 } },
  space:  { skyTop: '#082a33', skyHorizon: '#0e3a44', skyBottom: '#062028', sun: '#ffffff', sunElev: 25, sunAz: 40, sunI: 3.2, hemiSky: '#406070', hemiGround: '#000000', hemiI: 0.25, fog: null, fogD: 0, bloom: [0.6, 0.5, 0.75], exposure: 1.0, grade: { sat: 1.1, lift: '#04121a', gain: '#ffffff', vignette: 0.35, grain: 0.03 } },
};

// ---------- deterministic noise ----------
export function rng(seed = 1) { let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash3 = (x, y, z, s) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t);
export function noise3(x, y, z, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const L = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash3(xi + i, yi + j, zi + k, s);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), xf), L(h(0, 1, 0), h(1, 1, 0), xf), yf), L(L(h(0, 0, 1), h(1, 0, 1), xf), L(h(0, 1, 1), h(1, 1, 1), xf), yf), zf);
}
export function fbm(x, y, z, s = 0, oct = 5) { let v = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { v += a * noise3(x * f, y * f, z * f, s + i * 17); f *= 2.03; a *= 0.5; } return v; }
export const EASE = {
  linear: (t) => t, inSine: (t) => 1 - Math.cos((t * Math.PI) / 2), outSine: (t) => Math.sin((t * Math.PI) / 2), inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  inCubic: (t) => t * t * t, outCubic: (t) => 1 - (1 - t) ** 3, inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inOutQuint: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2), outExpo: (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)), inExpo: (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
};
const col = (c) => new THREE.Color(c);
const v3 = (a) => (a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(...a));

// ---------- grade pass (display space): lift/gain, saturation, vignette, grain, posterize+bayer dither, pixelate ----------
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2() }, uLift: { value: col('#000') }, uGain: { value: col('#fff') }, uSat: { value: 1 }, uVig: { value: 0.25 },
    uGrain: { value: 0.03 }, uDither: { value: 0 }, uPost: { value: 0 }, uPix: { value: 0 }, uSeed: { value: 0 }, uContrast: { value: 1.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform vec3 uLift, uGain; uniform float uSat,uVig,uGrain,uDither,uPost,uPix,uSeed,uContrast; varying vec2 vUv;
  float bayer(vec2 p){ int x=int(mod(p.x,4.)), y=int(mod(p.y,4.)); int i=x+y*4; float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return m[i]/16.-0.5; }
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453); }
  void main(){ vec2 uv=vUv; if(uPix>1.){ vec2 b=uPix/uRes; uv=(floor(uv/b)+.5)*b; }
    vec3 c=texture2D(tDiffuse,uv).rgb; c=(c-.5)*uContrast+.5; c=mix(uLift,uGain,c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat);
    vec2 q=vUv-.5; c*=1.-uVig*smoothstep(.25,.85,length(q*vec2(1.,.75))*1.25);
    c+=bayer(gl_FragCoord.xy)*uDither; // faint ordered dither (pixel3d refs: visible only in flat dark areas)
    if(uPost>1.){ vec2 px=floor(gl_FragCoord.xy/max(uPix,1.)); c=floor(c*uPost+.5+bayer(px))/uPost; }
    c+=(h(gl_FragCoord.xy)-.5)*uGrain; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`,
};

// Natural size: raw kit heights (measured) → real-world metres, so scale 1 = believable size next to a 1.78 m human.
const NAT_RAW = {"Bush_Common":1.58,"Bush_Common_Flowers":1.58,"Clover_1":1.14,"Clover_2":1.26,"CommonTree_1":7.26,"CommonTree_2":7.64,"CommonTree_3":9.43,"CommonTree_4":9.44,"CommonTree_5":7.01,"DeadTree_1":9.5,"DeadTree_2":11.49,"DeadTree_3":13.28,"DeadTree_4":12.77,"DeadTree_5":16.44,"Fern_1":2.69,"Flower_3_Group":2.05,"Flower_3_Single":2.07,"Flower_4_Group":2.49,"Flower_4_Single":2.42,"Grass_Common_Short":1.33,"Grass_Common_Tall":1.87,"Grass_Wispy_Short":1.07,"Grass_Wispy_Tall":1.67,"Mushroom_Common":0.46,"Mushroom_Laetiporus":0.77,"Pebble":0.1,"Petal":0.24,"Pine":7.5,"Pine_4":10.24,"Pine_5":8.72,"Plant_1":1.01,"Plant_1_Big":3.76,"Plant_7":0.25,"Plant_7_Big":0.25,"RockPath":0.12,"Rock_Medium":2.2,"TwistedTree":17};
const NAT_REAL = {"Bush_Common":1,"Bush_Common_Flowers":1,"Clover_1":0.22,"Clover_2":0.25,"CommonTree":7.5,"DeadTree":8,"Fern_1":0.9,"Flower_3_Group":0.5,"Flower_3_Single":0.5,"Flower_4_Group":0.55,"Flower_4_Single":0.55,"Grass_Common_Short":0.32,"Grass_Common_Tall":0.6,"Grass_Wispy_Short":0.4,"Grass_Wispy_Tall":0.7,"Mushroom_Common":0.3,"Mushroom_Laetiporus":0.35,"Pebble":0.08,"Petal":0.04,"Pine":8,"Plant_1":0.6,"Plant_1_Big":1.8,"Plant_7":0.15,"Plant_7_Big":0.25,"RockPath":0.12,"Rock_Medium":1.2,"TwistedTree":9};
const natKey = (o, n) => (n in o ? n : Object.keys(o).sort((a, b) => b.length - a.length).find((k) => n.startsWith(k)));
export function natScale(name) { const r = NAT_RAW[natKey(NAT_RAW, name)] ?? 1, m = NAT_REAL[natKey(NAT_REAL, name)] ?? r; return m / r; }

const loader = new GLTFLoader();
const gltfCache = new Map();
const texLoader = new THREE.TextureLoader();
function loadGLTF(url) { if (!gltfCache.has(url)) gltfCache.set(url, loader.loadAsync(url)); return gltfCache.get(url); }

export class Studio {
  constructor({ W = 1080, H = 1920, fps = 30, shot = {}, style = {}, pixel = 0 } = {}) {
    // style = reels/<slug>/bible/style3d.json; pixel = N renders a W×H buffer that is shown N× nearest-upscaled (pixel3d look)
    this.W = W; this.H = H; this.fps = fps; this.shot = shot; this.style = style; this.pixel = pixel;
    this.k = W / 1080; // k = resolution scale for px-sized effects
    this.THREE = THREE; this.EASE = EASE; this.rng = rng; this.noise3 = noise3; this.fbm = fbm; this.CLIPS = CLIPS; this.HAIR = HAIR;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(1); r.setSize(W, H); document.body.appendChild(r.domElement);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 3000);
    { const ls = shot.lens_shift ?? style.lens_shift ?? 0; if (ls) this.camera.setViewOffset(W, H, 0, ls * H, W, H); }   // safe-zone lift: content rendered higher in frame (opt-in per reel/shot)
    this.camera.position.set(0, 1.7, 6);
    this.pending = []; this.chars = []; this.updaters = []; this.uTime = { value: 0 }; this.driftAmt = 0; this.focusPt = new THREE.Vector3();
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: pixel ? 0 : 4 }) // pixel look: no MSAA → hard stair-stepped edges;
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.6, 0.8);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader); this.grade.uniforms.uRes.value.set(W, H);
    this.composer.addPass(this.grade);
    this.hemi = new THREE.HemisphereLight('#fff', '#444', 1); this.scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight('#fff', 2); this.sunLight.castShadow = true;
    const sc = this.sunLight.shadow; sc.mapSize.set(2048, 2048); sc.bias = -0.0004; sc.normalBias = 0.03; sc.radius = 3;
    Object.assign(sc.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 400 });
    this.scene.add(this.sunLight, this.sunLight.target);
    this.look('day');
  }
  info() { return { W: this.W, H: this.H, chars: this.chars.length, tris: this.renderer.info.render.triangles }; }
  async whenReady() { await Promise.all(this.pending); this.pending = []; }
  dispose() { this.renderer.dispose(); this.renderer.domElement.remove(); }
  track(p) { this.pending.push(p); return p; }

  // ----- look -----
  lookOverride(o = {}) { const L = this.L ?? {}; return this.look(this.lookName ?? 'day', { ...L, ...o, grade: { ...(L.grade ?? {}), ...(o.grade ?? {}) } }); }
  look(name, o = {}) {
    this.lookName = name;
    const L = (this.L = { ...LOOKS[name], ...o, grade: { ...LOOKS[name].grade, ...(o.grade ?? {}) } });
    this.renderer.toneMappingExposure = L.exposure;
    this.hemi.color.set(L.hemiSky); this.hemi.groundColor.set(L.hemiGround); this.hemi.intensity = L.hemiI;
    this.sunLight.color.set(L.sun); this.sunLight.intensity = L.sunI;
    const e = THREE.MathUtils.degToRad(L.sunElev), az = THREE.MathUtils.degToRad(L.sunAz);
    this.sunDir = new THREE.Vector3(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)).normalize();
    this.scene.fog = L.fog ? new THREE.FogExp2(L.fog, L.fogD) : null;
    this.scene.background = col(L.skyHorizon);
    [this.bloom.strength, this.bloom.radius, this.bloom.threshold] = L.bloom;
    const g = L.grade, u = this.grade.uniforms;
    u.uLift.value.set(g.lift ?? '#000'); u.uGain.value.set(g.gain ?? '#fff'); u.uSat.value = g.sat ?? 1; u.uVig.value = g.vignette ?? 0.25;
    u.uGrain.value = this.pixel ? (g.pixel_grain ?? 0) : (g.grain ?? 0.03); u.uDither.value = g.dither ?? (this.pixel ? 0.006 : 0); u.uPost.value = o.grade?.posterize ?? (this.pixel ? 0 : g.posterize ?? 0); /* pixel3d bible: smooth gradients, preset posterize off */ u.uPix.value = (g.pixel ?? 0) * this.k; u.uContrast.value = g.contrast ?? 1;
    if (L.fog !== null && name !== 'space') this.sky();
    return L;
  }

  // gradient sky dome with sun glow (no fog)
  sky(o = {}) {
    const L = this.L;
    if (this.skyMesh) this.scene.remove(this.skyMesh);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: col(o.top ?? L.skyTop) }, hor: { value: col(o.horizon ?? L.skyHorizon) }, bot: { value: col(o.bottom ?? L.skyBottom) }, sunDir: { value: this.sunDir }, sunC: { value: col(L.sun) }, glow: { value: o.glow ?? 1 } },
      vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `uniform vec3 top,hor,bot,sunC,sunDir; uniform float glow; varying vec3 vD;
        void main(){ float y=vD.y; vec3 c= y>0. ? mix(hor,top,pow(smoothstep(0.,.55,y),.8)) : mix(hor,bot,smoothstep(0.,.25,-y));
        float s=max(dot(normalize(vD),sunDir),0.); c+=sunC*(pow(s,600.)*3.+pow(s,24.)*.35+pow(s,4.)*.12)*glow; gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), m); this.skyMesh.renderOrder = -10; this.skyMesh.frustumCulled = false;
    this.scene.add(this.skyMesh);
    return this.skyMesh;
  }

  // ----- terrain -----
  heightAt(x, z) { const g = this.groundOpts; if (!g || !g.hills) return 0; const d = Math.hypot(x - (g.flatAt?.[0] ?? 0), z - (g.flatAt?.[1] ?? 0)); const flat = THREE.MathUtils.smoothstep(d, g.flatR ?? 8, (g.flatR ?? 8) * 2.5); return (fbm(x * g.freq, 0.5, z * g.freq, g.seed ?? 3, 4) - 0.5) * 2 * g.hills * flat; }
  ground({ color = '#7a9a40', color2, size = 800, seg = 160, hills = 0, freq = 0.02, seed = 3, flatAt = [0, 0], flatR = 8, flat = true, rough = 1 } = {}) {
    this.groundOpts = { hills, freq, seed, flatAt, flatR };
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, cA = col(color), cB = col(color2 ?? new THREE.Color(color).offsetHSL(0.02, 0.05, -0.08)), cols = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, this.heightAt(x, z)); const n = fbm(x * 0.08, 1, z * 0.08, seed + 9, 3); const c = cA.clone().lerp(cB, THREE.MathUtils.smoothstep(n, 0.35, 0.7)); cols.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    let g2 = geo; if (flat) { g2 = geo.toNonIndexed(); g2.computeVertexNormals(); } else geo.computeVertexNormals();
    const m = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, flatShading: flat }));
    m.receiveShadow = true; this.scene.add(m); return m;
  }
  // faceted low-poly mountain ring on the horizon
  mountains({ color = '#9a7aa8', count = 14, radius = 220, height = [40, 110], seed = 5, arc = [0, Math.PI * 2], snow } = {}) {
    const R = rng(seed), grp = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const a = arc[0] + ((i + R() * 0.6) / count) * (arc[1] - arc[0]), h = height[0] + R() * (height[1] - height[0]);
      const geo = new THREE.ConeGeometry(h * (0.9 + R() * 0.6), h, 7 + Math.floor(R() * 4), 4).toNonIndexed();
      const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); const k = 1 - Math.abs(y / h - 0.5) * 0.3; p.setX(j, p.getX(j) + (noise3(p.getX(j) * 0.1, y * 0.1, i, seed) - 0.5) * h * 0.25 * k); p.setZ(j, p.getZ(j) + (noise3(p.getZ(j) * 0.1, y * 0.1, i + 50, seed) - 0.5) * h * 0.25 * k); }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: col(color).offsetHSL((R() - 0.5) * 0.03, 0, (R() - 0.5) * 0.08), flatShading: true, roughness: 1 });
      const m = new THREE.Mesh(geo, mat); m.position.set(Math.cos(a) * radius * (0.85 + R() * 0.3), h / 2 - 4, Math.sin(a) * radius * (0.85 + R() * 0.3)); m.rotation.y = R() * 6;
      grp.add(m);
    }
    this.scene.add(grp); return grp;
  }
  // soft low-poly cloud puffs (flat-shaded, glow under bloom)
  clouds({ color = '#ffd0e8', count = 8, y = [40, 70], radius = [60, 180], size = [10, 22], seed = 7, emissive = 0.35 } = {}) {
    const R = rng(seed), grp = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: emissive, flatShading: true, roughness: 1, fog: true });
    for (let i = 0; i < count; i++) {
      const c = new THREE.Group(), a = R() * Math.PI * 2, r = radius[0] + R() * (radius[1] - radius[0]), s = size[0] + R() * (size[1] - size[0]);
      for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (0.5 + R() * 0.5), 1), mat); b.position.set((j - 2) * s * 0.55, R() * s * 0.2, (R() - 0.5) * s * 0.4); b.scale.y = 0.45; c.add(b); }
      c.position.set(Math.cos(a) * r, y[0] + R() * (y[1] - y[0]), Math.sin(a) * r); c.rotation.y = R() * 6; grp.add(c);
    }
    this.scene.add(grp); return grp;
  }
  // giant planet / moon hanging in the sky (striped or banded)
  skyPlanet({ pos = [-120, 90, -300], radius = 70, colors = ['#9fc3e0', '#e8eef8', '#7fa8d0'], bands = 14, opacity = 0.92, tilt = 0.25 } = {}) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d');
    for (let i = 0; i < 256; i++) { const t = Math.sin((i / 256) * bands * Math.PI + Math.sin(i * 0.05) * 0.8) * 0.5 + 0.5; x.fillStyle = new THREE.Color(colors[0]).lerp(col(colors[t > 0.66 ? 1 : 2]), t).getStyle(); x.fillRect(0, i, 64, 1); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.MeshBasicMaterial({ map: tex, fog: false, transparent: true, opacity, depthWrite: false }));
    m.position.set(...pos); m.rotation.z = tilt; m.renderOrder = -5; this.scene.add(m); return m;
  }
  stars({ count = 1600, radius = 1200, size = 1.6, color = '#ffffff', seed = 11 } = {}) {
    const R = rng(seed), p = [];
    for (let i = 0; i < count; i++) { const u = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.push(Math.cos(a) * s * radius, u * radius, Math.sin(a) * s * radius); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: size * this.k, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
    this.scene.add(pts); return pts;
  }

  // ----- pixel-textured planet (point-filtered continents, rim atmosphere, rings, night lights) -----
  planet({ seed = 1, radius = 1, pixels = 72, palette = {}, ice = 0.82, sea = 0.5, rings = false, lights = false, atmosphere = '#9fd8ff', pos = [0, 0, 0] } = {}) {
    const P = { deep: '#1c4fa8', shallow: '#3a86d8', land: '#6aa84f', land2: '#a8c060', high: '#8a7a50', snow: '#f4f4f0', ...palette };
    const w = pixels * 2, h = pixels, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    const le = document.createElement('canvas'); le.width = w; le.height = h; const lx = le.getContext('2d'); lx.fillStyle = '#000'; lx.fillRect(0, 0, w, h);
    const R = rng(seed + 99);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const lat = (0.5 - (j + 0.5) / h) * Math.PI, lon = ((i + 0.5) / w) * Math.PI * 2, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
      const n = fbm(cx * 1.6 + 5, cy * 1.6, cz * 1.6, seed, 5), d = fbm(cx * 4, cy * 4, cz * 4, seed + 3, 3);
      let c;
      if (Math.abs(cy) > ice + (d - 0.5) * 0.15) c = P.snow;
      else if (n < sea - 0.06) c = P.deep; else if (n < sea) c = P.shallow;
      else if (n < sea + 0.08) c = d > 0.55 ? P.land2 : P.land; else if (n < sea + 0.14) c = P.high; else c = P.snow;
      x.fillStyle = c; x.fillRect(i, j, 1, 1);
      if (lights && n > sea && n < sea + 0.1 && R() < 0.22) { lx.fillStyle = R() < 0.5 ? '#ffd060' : '#ffb040'; lx.fillRect(i, j, 1, 1); }
    }
    const mk = (c) => { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; };
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ map: mk(cv), roughness: 0.55, metalness: 0, ...(lights ? { emissiveMap: mk(le), emissive: '#ffffff', emissiveIntensity: 2.2 } : {}) });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), mat); grp.add(ball);
    if (atmosphere) {
      const am = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide, uniforms: { c: { value: col(atmosphere) } },
        vertexShader: 'varying vec3 vN, vV; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        fragmentShader: 'uniform vec3 c; varying vec3 vN, vV; void main(){ float f=pow(1.-abs(dot(vN,vV)),3.); gl_FragColor=vec4(c*f*1.4,f); }' });
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.06, 48, 32), am));
    }
    if (rings) {
      const rm = new THREE.MeshBasicMaterial({ color: '#f4f4ff', side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
      for (const [a, b] of [[1.45, 1.49], [1.55, 1.58], [1.66, 1.68]]) { const r = new THREE.Mesh(new THREE.RingGeometry(radius * a, radius * b, 128), rm); r.rotation.x = Math.PI / 2 - 0.35; r.rotation.y = 0.25; grp.add(r); }
    }
    grp.position.set(...pos); this.scene.add(grp); grp.userData.ball = ball; return grp;
  }

  // ----- CC0 asset packs (library/assets/3d/<vendor>/<pack>): S.asset('kenney/furniture-kit/chair', {...}) or S.asset('quaternius/downtown/Building_Small_1') -----
  // height: scale so the model's bounding box is this tall (metres); width: widest x/z side in metres (flat things: rugs, roads); otherwise scale multiplies the native size. Base sits on pos.y, centred on x/z when center.
  asset(name, { pos = [0, 0, 0], scale = 1, height, width, rotY = 0, tint, shadow = true, center = false, onLoad } = {}) {
    const grp = new THREE.Group();
    this.track(loadGLTF(assetURL(name)).then((g) => {
      const m = g.scene.clone(true);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = shadow; o.receiveShadow = true; if (tint) { o.material = o.material.clone(); o.material.color.multiply(col(tint)); } } });
      const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3());
      const k = height ? height / Math.max(sz.y, 1e-4) : width ? width / Math.max(sz.x, sz.z, 1e-4) : scale;
      m.scale.setScalar(k); m.position.y -= b.min.y * k;
      if (center) { m.position.x -= ((b.min.x + b.max.x) / 2) * k; m.position.z -= ((b.min.z + b.max.z) / 2) * k; }
      grp.add(m); grp.userData.size = sz.multiplyScalar(k); onLoad?.(grp);
    }));
    grp.position.set(...pos); grp.rotation.y = rotY; this.scene.add(grp); return grp;
  }

  // ----- nature kit (CC0 Stylized Nature MegaKit): single props and instanced scatter with wind -----
  async model(name) { const g = await loadGLTF(ASSETS.nature(name)); return g.scene; }
  prop(name, { pos = [0, 0, 0], scale = 1, rotY = 0, tint, shadow = true, ground = true } = {}) {
    const grp = new THREE.Group();
    this.track(this.model(name).then((src) => {
      const m = src.clone(true);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = shadow; o.receiveShadow = true; if (tint) { o.material = o.material.clone(); o.material.color.multiply(col(tint)); } } });
      grp.add(m);
    }));
    const p = v3(pos); if (ground) p.y += this.heightAt(p.x, p.z);
    grp.position.copy(p); grp.scale.setScalar(scale * natScale(name)); grp.rotation.y = rotY; this.scene.add(grp); return grp;
  }
  scatter(name, { count = 200, area = [-30, -30, 30, 30], ring, seed = 1, scale = [0.8, 1.3], avoid, avoidR = 1.5, tint, shadow = false, wind = 0.08, list } = {}) {
    const R = rng(seed + name), mats = [];
    const pts = list ?? [];
    for (let i = 0; !list && pts.length < count && i < count * 20; i++) {
      let x, z;
      if (ring) { const a = R() * Math.PI * 2, r = ring[0] + R() * (ring[1] - ring[0]); x = Math.cos(a) * r + (ring[2] ?? 0); z = Math.sin(a) * r + (ring[3] ?? 0); }
      else { x = area[0] + R() * (area[2] - area[0]); z = area[1] + R() * (area[3] - area[1]); }
      if (avoid && avoid(x, z, avoidR)) continue;
      pts.push({ x, z, s: scale[0] + R() * (scale[1] - scale[0]), r: R() * Math.PI * 2 });
    }
    const grp = new THREE.Group(); this.scene.add(grp);
    this.track(this.model(name).then((src) => {
      src.updateMatrixWorld(true);
      src.traverse((o) => {
        if (!o.isMesh) return;
        const mat = o.material.clone(); if (tint) mat.color.multiply(col(tint));
        if (wind) this.addWind(mat, wind);
        const im = new THREE.InstancedMesh(o.geometry, mat, pts.length); im.castShadow = shadow; im.receiveShadow = true;
        const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
        const ns = natScale(name); pts.forEach((p, i) => { Q.setFromAxisAngle(up, p.r); S.setScalar(p.s * ns); M.compose(new THREE.Vector3(p.x, this.heightAt(p.x, p.z), p.z), Q, S).multiply(o.matrixWorld); im.setMatrixAt(i, M); });
        im.frustumCulled = false; grp.add(im); mats.push(mat);
      });
    }));
    return grp;
  }
  addWind(mat, amt = 0.08) {
    const uT = this.uTime;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = uT;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
        vec3 ip = vec3(0.);
        #endif
        float hgt = max(position.y, 0.);
        transformed.x += sin(uT*1.7 + ip.x*0.35 + ip.z*0.21) * ${amt.toFixed(3)} * hgt;
        transformed.z += cos(uT*1.3 + ip.z*0.31) * ${(amt * 0.6).toFixed(3)} * hgt;`);
    };
    mat.customProgramCacheKey = () => 'wind' + amt;
  }

  // ----- simple low-poly architecture -----
  house({ pos = [0, 0, 0], w = 4, d = 5, h = 3, wall = '#f0e6d8', roof = '#b04a3a', rotY = 0, windows = '#ffd890', lit = 0 } = {}) {
    const g = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9, flatShading: true }), rm = new THREE.MeshStandardMaterial({ color: roof, roughness: 0.8, flatShading: true });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm); body.position.y = h / 2; g.add(body);
    const rs = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, h * 0.6)]);
    const roofM = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: d + 0.4, bevelEnabled: false }), rm); roofM.position.set(0, h, -d / 2 - 0.2); g.add(roofM);
    const winM = new THREE.MeshStandardMaterial({ color: windows, emissive: windows, emissiveIntensity: lit });
    for (const sx of [-1, 1]) { const wi = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.05), winM); wi.position.set(sx * w * 0.25, h * 0.55, d / 2 + 0.03); g.add(wi); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const p = v3(pos); p.y += this.heightAt(p.x, p.z); g.position.copy(p); g.rotation.y = rotY; this.scene.add(g); return g;
  }
  rock({ pos = [0, 0, 0], size = 2, color = '#8a8078', seed = 1, squash = 0.7 } = {}) {
    const geo = new THREE.IcosahedronGeometry(size, 1).toNonIndexed(), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(0.8 + noise3(v.x * 0.7, v.y * 0.7, v.z * 0.7, seed) * 0.45); p.setXYZ(i, v.x, v.y * squash, v.z); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })); m.castShadow = m.receiveShadow = true;
    const q = v3(pos); q.y += this.heightAt(q.x, q.z); m.position.copy(q); this.scene.add(m); return m;
  }
  glowOrb({ pos = [0, 1, 0], color = '#ffe0a0', size = 0.12, intensity = 3, light = 0 } = {}) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 8), new THREE.MeshBasicMaterial({ color: col(color).multiplyScalar(intensity) }));
    m.position.set(...pos); this.scene.add(m);
    if (light) { const l = new THREE.PointLight(color, light, 8, 2); m.add(l); }
    return m;
  }

  // ----- city / interior primitives (pixel3d bible §4: the references are mostly cities and interiors) -----
  box({ pos = [0, 0, 0], size = [1, 1, 1], color = '#888', emissive = null, ei = 1, rotY = 0, rough = 0.85, shadow = true, map = null } = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness: rough, flatShading: true, map, ...(emissive ? { emissive, emissiveIntensity: ei } : {}) }));
    m.position.set(pos[0], pos[1] + size[1] / 2, pos[2]); m.rotation.y = rotY; m.castShadow = m.receiveShadow = shadow; this.scene.add(m); return m;
  }
  // window-grid texture: cols × rows cells, share `lit` of them glowing (deterministic per seed); used as map + emissiveMap
  windowTex({ cols = 6, rows = 12, lit = 0.35, color = '#ffd28a', wall = '#2a2d3a', frame = '#14161e', seed = 1 } = {}) {
    const R = rng(seed), cw = 8, ch = 10, c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch;
    const g = c.getContext('2d'); g.fillStyle = wall; g.fillRect(0, 0, c.width, c.height);
    const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, e.width, e.height);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = R() < lit, k = 0.75 + R() * 0.25; g.fillStyle = on ? color : frame; g.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4);
      if (on) { ge.globalAlpha = k; ge.fillStyle = color; ge.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4); }
    }
    const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e);
    for (const x of [t, te]) { x.magFilter = THREE.NearestFilter; x.colorSpace = THREE.SRGBColorSpace; }
    return { map: t, emissiveMap: te };
  }
  // instanced-ish skyline: boxes with lit window grids; area [x0,z0,x1,z1]; avoid(x,z) → true keeps a spot clear
  city({ area = [-60, -120, 60, -30], count = 40, height = [12, 60], width = [6, 14], wall = ['#2a2d3a', '#3a3340', '#262a36'], lit = 0.35, windowColor = '#ffd28a', glow = 1.4, seed = 7, avoid = null, roofs = '#1a1c24' } = {}) {
    const R = rng(seed), grp = new THREE.Group(), texes = [0, 1, 2].map((i) => this.windowTex({ lit, color: windowColor, wall: wall[i % wall.length], seed: seed * 10 + i }));
    for (let i = 0, tries = 0; i < count && tries < count * 20; tries++) {
      const x = area[0] + R() * (area[2] - area[0]), z = area[1] + R() * (area[3] - area[1]); if (avoid?.(x, z)) continue;
      const w = width[0] + R() * (width[1] - width[0]), d = width[0] + R() * (width[1] - width[0]), h = height[0] + R() * (height[1] - height[0]), tx = texes[i % 3];
      const side = (rep) => { const m = tx.map.clone(), em = tx.emissiveMap.clone(); for (const q of [m, em]) { q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(...rep); q.needsUpdate = true; } return new THREE.MeshStandardMaterial({ map: m, emissive: '#ffffff', emissiveMap: em, emissiveIntensity: glow, roughness: 0.9, flatShading: true }); };
      const top = new THREE.MeshStandardMaterial({ color: roofs, roughness: 1, flatShading: true });
      const mats = [side([d / 8, h / 10]), side([d / 8, h / 10]), top, top, side([w / 8, h / 10]), side([w / 8, h / 10])];
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; grp.add(b); i++;
    }
    this.scene.add(grp); return grp;
  }
  // string of bulbs between two points with sag (bloom does the glow); light: point lights on every nth bulb
  stringLights({ from = [-3, 2.5, 0], to = [3, 2.5, 0], count = 12, sag = 0.4, color = '#ffd9a0', size = 0.05, intensity = 4, light = 0, every = 4 } = {}) {
    const A = v3(from), B = v3(to), out = [];
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, (_, i) => { const u = i / 23, p = A.clone().lerp(B, u); p.y -= sag * 4 * u * (1 - u); return p; })), new THREE.LineBasicMaterial({ color: '#111' }));
    this.scene.add(wire);
    for (let i = 0; i < count; i++) { const u = (i + 0.5) / count, p = A.clone().lerp(B, u); p.y -= sag * 4 * u * (1 - u); out.push(this.glowOrb({ pos: [p.x, p.y, p.z], color, size, intensity, light: light && i % every === 0 ? light : 0 })); }
    return out;
  }

  // ----- characters (CC0 Universal Base Characters + Universal Animation Library, same rig) -----
  async character(o = {}) {
    const c = new Character(this, o); this.chars.push(c); await this.track(c.load()); return c;
  }

  // ----- camera -----
  // keys: [{t, pos:[x,y,z], look:[x,y,z], fov?, ease?}] — each key's ease shapes the segment arriving at it.
  // style.camera_smooth (bible/style3d.json): one C1 cubic through all keys (Bessel tangents, one-sided non-zero ends,
  // whole-key holds stay still), per-key eases ignored, so the camera never stops at a key. Short end carriers that
  // reverse the move are dropped (the path extrapolates through the cut instead).
  camKeys(t, keys) {
    if (this.style?.camera_smooth || this.shot?.camera3d?.smooth) return this.camSpline(t, keys);
    const k = keys; let a = k[0], b = k[0];
    for (let i = 0; i < k.length; i++) { if (k[i].t <= t) { a = k[i]; b = k[Math.min(i + 1, k.length - 1)]; } }
    if (t <= k[0].t) { a = b = k[0]; }
    const u = a === b ? 0 : (EASE[b.ease ?? 'inOutSine'] ?? EASE.inOutSine)(THREE.MathUtils.clamp((t - a.t) / (b.t - a.t), 0, 1));
    const P = (q) => (typeof q === 'function' ? q(t) : v3(q));
    this.camera.position.copy(P(a.pos).lerp(P(b.pos), u));
    const look = P(a.look).lerp(P(b.look), u); this.camera.lookAt(look); this.lookPt = look;
    const fov = THREE.MathUtils.lerp(a.fov ?? 42, b.fov ?? a.fov ?? 42, u); if (fov !== this.camera.fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    return this.camera;
  }
  // scalar C1 Hermite through (ts, vs); hold[i] = segment i is a hold (zero tangents at both ends)
  spline(t, ts, vs, hold = [], tau = 0.5) {
    const n = ts.length; if (n === 1) return vs[0];
    const d = []; for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / Math.max(1e-6, ts[i + 1] - ts[i]));
    const m = (i) => {
      if (i === 0) return hold[0] ? 0 : d[0];
      if (i === n - 1) return hold[n - 2] ? 0 : d[n - 2];
      if (hold[i - 1] || hold[i]) return 0;
      const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i]; return (d[i - 1] * h1 + d[i] * h0) / (h0 + h1);
    };
    if (t <= ts[0]) return vs[0] + m(0) * (t - ts[0]) * (hold[0] ? 0 : 1);
    if (t >= ts[n - 1]) { const e = t - ts[n - 1]; return vs[n - 1] + m(n - 1) * tau * (1 - Math.exp(-e / tau)); } // past the end: glide out, never a hard freeze
    let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m(i + 1);
  }
  camSpline(t, keys) {
    const P = (q) => (typeof q === 'function' ? q(t) : v3(q));
    let K = keys.map((k) => ({ t: k.t, p: P(k.pos), l: P(k.look), f: k.fov ?? 42 }));
    const vec = (a, b) => [b.p.x - a.p.x, b.p.y - a.p.y, b.p.z - a.p.z, b.l.x - a.l.x, b.l.y - a.l.y, b.l.z - a.l.z];
    const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
    if (K.length >= 4 && K[1].t - K[0].t <= 0.35 && dot(vec(K[0], K[1]), vec(K[1], K[2])) < 0) K = K.slice(1);
    let n = K.length;
    if (n >= 3 && K[n - 1].t - K[n - 2].t <= 0.35 && dot(vec(K[n - 2], K[n - 1]), vec(K[n - 3], K[n - 2])) < 0) { K = K.slice(0, -1); n--; }
    const ts = K.map((k) => k.t), hold = K.slice(0, -1).map((k, i) => vec(k, K[i + 1]).every((x) => Math.abs(x) < 1e-6) && Math.abs(k.f - K[i + 1].f) < 1e-6);
    const ch = (g) => this.spline(t, ts, K.map(g), hold);
    this.camera.position.set(ch((k) => k.p.x), ch((k) => k.p.y), ch((k) => k.p.z));
    const look = new THREE.Vector3(ch((k) => k.l.x), ch((k) => k.l.y), ch((k) => k.l.z)); this.camera.lookAt(look); this.lookPt = look;
    let fov = ch((k) => k.f); const fs = K.map((k) => k.f); fov = Math.min(Math.max(fov, Math.min(...fs) - 2), Math.max(...fs) + 2); // no FOV overshoot
    if (fov !== this.camera.fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    return this.camera;
  }
  // third-person follow cam behind a character (uses its facing)
  camFollow(ch, { dist = 3.4, height = 1.75, side = 0.45, look = 1.35, ahead = 2.0, fov = 42 } = {}) {
    const r = ch.root, fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(r.quaternion), right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    this.camera.position.copy(r.position).addScaledVector(fwd, -dist).addScaledVector(right, -side).add(new THREE.Vector3(0, height, 0));
    const lp = r.position.clone().addScaledVector(fwd, ahead).add(new THREE.Vector3(0, look, 0)); this.camera.lookAt(lp); this.lookPt = lp;
    if (fov !== this.camera.fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  drift(amount = 1) { this.driftAmt = amount; } // handheld-style micro motion (deterministic)
  focus(p) { this.focusPt.copy(v3(p)); } // shadow camera centre

  // path helper: CatmullRom through [[x,z],...] on the terrain; returns {at(u), dirAt(u), length}
  path(points, { y = 0 } = {}) {
    const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, y, z)));
    const L = c.getLength();
    return { curve: c, length: L, at: (u) => { const p = c.getPointAt(THREE.MathUtils.clamp(u, 0, 1)); p.y = this.heightAt(p.x, p.z) + y; return p; }, dirAt: (u) => c.getTangentAt(THREE.MathUtils.clamp(u, 0, 0.999)) };
  }
  near(path, r = 1.5, samples = 80) { const pts = Array.from({ length: samples + 1 }, (_, i) => path.at(i / samples)); return (x, z, rr = r) => pts.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < rr * rr); }

  onUpdate(fn) { this.updaters.push(fn); }
  beginFrame(t, f) { this.t = t; this.f = f; this.uTime.value = t; this.grade.uniforms.uSeed.value = (f * 0.6180339) % 1 * 100; }
  endFrame(t) {
    for (const c of this.chars) c.update(t);
    for (const fn of this.updaters) fn(t);
    if (this.driftAmt) { const a = this.driftAmt * 0.012; this.camera.rotation.x += (noise3(t * 0.5, 1, 2, 7) - 0.5) * a; this.camera.rotation.y += (noise3(t * 0.45, 3, 4, 8) - 0.5) * a; this.camera.rotation.z += (noise3(t * 0.4, 5, 6, 9) - 0.5) * a * 0.5; }
    const fp = this.lookPt ?? this.focusPt; this.sunLight.position.copy(fp).addScaledVector(this.sunDir, 150); this.sunLight.target.position.copy(fp); this.sunLight.target.updateMatrixWorld();
    this.composer.render();
  }
}

// ---------- Character: body + hair + painted outfit + accessories + clip blending ----------
const animCache = { p: null };
function loadClips() { if (!animCache.p) animCache.p = loadGLTF(ASSETS.anims).then((g) => Object.fromEntries(g.animations.map((a) => [a.name, a]))); return animCache.p; }
const OUTFIT_DEFAULT = { top: '#b8452f', open: null, bottom: '#3e5f8f', shoes: '#2b2622', sleeves: 'long', topStripe: null, bottomStripe: null, stripeFreq: 22, belt: null };

export class Character {
  constructor(S, o) {
    this.S = S; this.o = { body: 'male', skin: 'light', hair: 'Hair_SimpleParted', hairColor: '#3a2618', brows: true, outfit: {}, backpack: null, anims: [{ clip: 'Idle_Loop', at: 0 }], height: 1.78, ...o };
    this.o.outfit = { ...OUTFIT_DEFAULT, ...this.o.outfit };
    this.root = new THREE.Group(); S.scene.add(this.root);
    this.anims = this.o.anims; this.blend = o.blend ?? 0.3;
  }
  async load() {
    const S = this.S, o = this.o;
    const [g, clips] = await Promise.all([loadGLTF(ASSETS[o.body]), loadClips()]);
    const model = SkeletonUtils.clone(g.scene); this.model = model; this.root.add(model);
    this.clips = clips;
    model.updateMatrixWorld(true);
    const meshes = []; model.traverse((m) => { if (m.isSkinnedMesh) { meshes.push(m); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    const body = meshes.reduce((a, b) => (b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a));
    this.body = body; this.skeleton = body.skeleton;
    this.bones = Object.fromEntries(this.skeleton.bones.map((b) => [b.name, b]));
    // normalise height
    const head = this.bones.Head ?? this.bones.head, wp = new THREE.Vector3();
    if (head) { head.getWorldPosition(wp); const s = (o.height * 0.93) / Math.max(0.1, wp.y); model.scale.multiplyScalar(s); model.updateMatrixWorld(true); }
    // skin
    const skinUrl = ASSETS.skin[o.body]?.[o.skin];
    body.material = body.material.clone();
    if (skinUrl) { const t = await texLoader.loadAsync(skinUrl); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; body.material.map = t; }
    if (o.skinTint) body.material.color.set(o.skinTint);
    this.paintOutfit(body);
    // hair + brows rebound onto this skeleton
    const extras = [o.hair, o.brows ? (o.body === 'female' ? 'Eyebrows_Female' : 'Eyebrows_Regular') : null, o.beard ? 'Hair_Beard' : null].filter(Boolean);
    for (const name of extras) {
      const hg = await loadGLTF(ASSETS.hair(name)); const hs = SkeletonUtils.clone(hg.scene);
      hs.traverse((m) => {
        if (!m.isSkinnedMesh) return;
        const bones = m.skeleton.bones.map((b) => this.bones[b.name] ?? b);
        const sm = new THREE.SkinnedMesh(m.geometry, m.material.clone()); sm.castShadow = true; sm.frustumCulled = false;
        if (o.hairColor && !/Eyebrows/.test(name)) sm.material.color.set(o.hairColor);
        if (/Eyebrows/.test(name)) sm.material.color.set(o.hairColor ?? '#2a1a10');
        body.parent.add(sm); sm.bind(new THREE.Skeleton(bones, m.skeleton.boneInverses), body.bindMatrix);
      });
    }
    if (o.backpack) this.addBackpack(o.backpack);
    this.mixer = new THREE.AnimationMixer(model);
    this.actions = {};
    for (const a of this.anims) this.action(a.clip);
    return this;
  }
  action(name) {
    if (!this.actions[name]) { const clip = this.clips[name]; if (!clip) throw new Error(`unknown clip ${name}. Available: ${Object.keys(this.clips).join(', ')}`); const ac = this.mixer.clipAction(clip); ac.play(); ac.setEffectiveWeight(0); this.actions[name] = ac; }
    return this.actions[name];
  }
  boneBind(name) { const i = this.skeleton.bones.findIndex((b) => b.name === name); return i < 0 ? null : new THREE.Matrix4().copy(this.skeleton.boneInverses[i]).invert(); }
  // Paint clothing onto the base body by bind-pose regions measured from the skeleton (no extra meshes).
  paintOutfit(body) {
    const O = this.o.outfit, pos = (n) => { const m = this.boneBind(n); return m ? new THREE.Vector3().setFromMatrixPosition(m) : null; };
    const headP = pos('Head'), footL = pos('foot_l'), footR = pos('foot_r'), pelvis = pos('pelvis'), neck = pos('neck_01'), handL = pos('hand_l'), handR = pos('hand_r'), elbowL = pos('lowerarm_l'), ballL = pos('ball_l');
    if (!headP || !footL || !pelvis) { console.log('outfit: bones missing', Object.keys(this.bones).slice(0, 20).join(',')); return; }
    const footMid = footL.clone().add(footR ?? footL).multiplyScalar(0.5), up = headP.clone().sub(footMid).normalize(), height = headP.clone().sub(footMid).length() / 0.93;
    const side = handL.clone().sub(handR ?? handL); side.addScaledVector(up, -side.dot(up)).normalize();
    const fwd = ballL ? ballL.clone().sub(footL) : new THREE.Vector3().crossVectors(side, up); fwd.addScaledVector(up, -fwd.dot(up)).normalize();
    const hOf = (p) => p.clone().sub(footMid).dot(up) / height, lat = (p) => Math.abs(p.clone().sub(footMid).dot(side)) / height;
    const U = {
      uFoot: { value: footMid }, uUp: { value: up }, uSide: { value: side }, uFwd: { value: fwd }, uHt: { value: height },
      uShoe: { value: hOf(footL) + 0.035 }, uWaist: { value: hOf(pelvis) + 0.045 }, uNeck: { value: hOf(neck) - 0.035 },
      uWrist: { value: lat(handL) - 0.015 }, uElbow: { value: lat(elbowL) + 0.01 }, uSleeve: { value: O.sleeves === 'short' ? 0 : O.sleeves === 'none' ? -1 : 1 },
      cTop: { value: col(O.top) }, cOpen: { value: col(O.open ?? O.top) }, cBot: { value: col(O.bottom) }, cShoe: { value: col(O.shoes) },
      cTopS: { value: col(O.topStripe ?? O.top) }, cBotS: { value: col(O.bottomStripe ?? O.bottom) }, uFreq: { value: O.stripeFreq }, uOpen: { value: O.open ? 1 : 0 },
    };
        const m = body.material;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vBind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBind = (bindMatrix * vec4(position,1.)).xyz;');
      sh.fragmentShader = `varying vec3 vBind; uniform vec3 uFoot,uUp,uSide,uFwd,cTop,cOpen,cBot,cShoe,cTopS,cBotS; uniform float uHt,uShoe,uWaist,uNeck,uWrist,uElbow,uSleeve,uFreq,uOpen;\n` +
        sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 d = vBind - uFoot; float h = dot(d,uUp)/uHt; float l = abs(dot(d,uSide))/uHt; float fw = dot(d,uFwd)/uHt;
          float tex = dot(diffuseColor.rgb, vec3(.33)); float shade = .78 + .32*tex; vec3 c = diffuseColor.rgb; float done = 0.;
          if (h < uShoe) { c = cShoe*shade; done = 1.; }
          else if (h < uWaist) { float s = step(.5, fract(h*uFreq)); c = mix(cBot,cBotS,s)*shade; done = 1.; }
          else if (h < uNeck + (l > .075 ? .095 : 0.)) { float lim = uSleeve > .5 ? uWrist : (uSleeve > -.5 ? uElbow : .085);
            if (l < lim) { float s = step(.5, fract(h*uFreq)); vec3 tc = mix(cTop,cTopS,s);
              if (uOpen > .5 && l < .032 && fw > 0. && h > uWaist + .02) tc = cOpen;
              c = tc*shade; done = 1.; } }
          diffuseColor.rgb = c; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = max(roughnessFactor, .75);');
    };
    m.customProgramCacheKey = () => 'outfit' + JSON.stringify(O);
  }
  addBackpack(color) {
    const sp = this.bones.spine_03 ?? this.bones.spine_02; if (!sp) return;
    this.model.updateMatrixWorld(true);
    const wp = new THREE.Vector3(); sp.getWorldPosition(wp);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.root.quaternion);
    const bl = this.bones.ball_l, fl = this.bones.foot_l; if (bl && fl) { const a = new THREE.Vector3(), b = new THREE.Vector3(); bl.getWorldPosition(a); fl.getWorldPosition(b); fwd.copy(a.sub(b)).setY(0).normalize(); }
    const h = this.o.height, pack = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(h * 0.2, h * 0.24, h * 0.09), mat); pack.add(box);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(h * 0.14, h * 0.08, h * 0.03), new THREE.MeshStandardMaterial({ color: col(color).multiplyScalar(0.8), roughness: 0.9 })); pocket.position.set(0, -h * 0.05, -h * 0.055); pack.add(pocket);
    pack.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    pack.position.copy(wp).addScaledVector(fwd, -h * 0.1).add(new THREE.Vector3(0, -h * 0.05, 0));
    pack.lookAt(pack.position.clone().add(fwd));
    this.S.scene.add(pack); sp.attach(pack); this.backpack = pack;
  }
  // anims: [{clip, at (s), speed=1, offset=0 (s)}]; crossfade `blend` s at each switch
  update(t) {
    if (!this.mixer) return;
    const A = this.anims, w = {};
    let cur = 0; for (let i = 0; i < A.length; i++) if (t >= A[i].at) cur = i;
    for (const a of A) w[a.clip] = 0;
    const a = A[cur], prev = A[cur - 1], k = prev ? THREE.MathUtils.clamp((t - a.at) / this.blend, 0, 1) : 1;
    w[a.clip] = (w[a.clip] ?? 0) + k; if (prev && k < 1) w[prev.clip] = (w[prev.clip] ?? 0) + (1 - k);
    for (const seg of A) {
      const ac = this.action(seg.clip), dur = ac.getClip().duration;
      const active = seg === a || (seg === prev && k < 1);
      if (!active) continue;
      const lt = Math.max(0, (t - seg.at) * (seg.speed ?? 1) + (seg.offset ?? 0));
      ac.time = /_Loop$|Dance|Idle|Sword_Idle/.test(seg.clip) || seg.loop ? lt % dur : Math.min(lt, dur - 1e-3);
    }
    for (const [n, ac] of Object.entries(this.actions)) ac.setEffectiveWeight(w[n] ?? 0);
    this.mixer.update(0);
  }
  // place on terrain and face a direction (radians) or a point
  place(x, z, face) { this.root.position.set(x, this.S.heightAt(x, z), z); if (typeof face === 'number') this.root.rotation.y = face; else if (face) this.root.lookAt(face[0], this.root.position.y, face[1]); return this; }
  walkPath(path, u) { const p = path.at(u), d = path.dirAt(u); this.root.position.copy(p); this.root.rotation.y = Math.atan2(d.x, d.z); return this; }
}
