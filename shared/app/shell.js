// The app shell shared by every spot: renderer, camera and the three ways to
// move (Explore, Fly, Walk), camera flights, places and labels, the cutaway
// and x-ray switches, the era switch, interior lighting and the frame loop.
//
// A spot subclasses SpotApp, passes its config to the constructor, builds its
// scene in build() and fills in the hooks below that concern its monuments.
//
// Config:
//   id                 storage-key prefix ('gatech' -> 'gatech-quality' ...)
//   site               { lat, lon, utcOffset, timeZone }
//   atmosphere         options for installAtmosphere
//   bounds             { x0, x1, z0, z1 } the explorable area (orbit centre stays inside)
//   fly                { margin, yMax } extra room for free flight
//   maxDistance        furthest orbit distance
//   views              { default, portrait, ...: [[pos], [target]] }  (?view=, Home, tour)
//   hour               default local time
//   places, groups     place list (see gatech/js/data/places.js) and its groups
//   shortNames         { placeId: short map label }
//   section            { target, plane } default cutaway
//   eras               { today: { short, long }, built: { short, long } } UI names
//   walkFallback       [x, z] where to stand if the era change removes the floor
//   toggles            { name: default } extra on/off settings (data-toggle checkboxes)
//   reserved           ids of extra page panels that map labels must keep clear of
//   welcome            false: no welcome screen on the first visit
//   fogDensity         haze density (default 0.00017)
//   noFitViews         named views in tight spaces: not pulled back on tall screens
//
// Cutaway tool (this.section), built by the site:
//   enabled, target, plane ('x' | 'z'), offset, flip, era    current cut
//   set({ era, flip, target, plane, offset })                 change it and rebuild
//   setEnabled(on)       clip the stone and show the cut faces (throws if the cut cannot be built)
//   update()             rebuild (after an era change)
//   defaultOffset(target, plane), range() -> [min, max] offset
//   viewpoint() -> { pos: [x, y, z], target: [x, y, z] }       a good view of the cut
//
// Places: interior places name the structure they are in (p.struct) and give
// p.local = [x, y, z] in that structure's frame (structFrame); exterior places
// give p.world = [x, y | null, z] (null: on the ground).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TouchMap } from '../engine/touchmap.js';
import { SkySystem } from '../engine/sky.js';
import { LabelLayer } from '../engine/labels.js';
import { WalkController } from '../engine/walk.js';
import { FlyController } from '../engine/fly.js';
import { WalkWorld } from '../engine/walkworld.js';
import { installAtmosphere } from '../engine/atmosphere.js';
import { HDR } from '../engine/light.js';
import { Post } from '../engine/post.js';
import { createUI } from './ui.js';
import { createTour } from './tour.js';
import { Back, watchLayers, swipeToClose } from './back.js';
import { typing } from '../engine/util.js';
import { startMeter } from './fps.js';
import { readAgain, watchLost } from './lost.js';

const $ = (id) => document.getElementById(id);

export class SpotApp {
  constructor(cfg) {
    this.cfg = cfg;
    const params = this.params = new URLSearchParams(location.search);
    this.coarse = matchMedia('(pointer: coarse)').matches;
    const storedQ = (() => { try { return localStorage.getItem(`${cfg.id}-quality`); } catch (e) { return null; } })();
    const quality = this.quality = params.get('q') || storedQ || (this.coarse || innerWidth < 900 ? 'medium' : 'high');
    // (the sun's wide shadow map and the contact shading: a computer's, guidebook 5.35)
    this.fine = quality === 'high' && !this.coarse;
    installAtmosphere({ ...cfg.atmosphere, wide: this.fine });
    this.STILL = parseInt(params.get('still') || '0', 10);
    this.places = cfg.places;
    this.groups = cfg.groups;

    const container = this.container = $('app');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !HDR, powerPreference: 'high-performance' });
      // (a `flat` value is taken from a triangle's last corner; Apple's Metal takes it from the first, so Safari's engine, and Chrome on a Mac or an
      // iPhone, writes the index array anew for every mesh that draws a part of it: the buildings' took a gigabyte of graphics memory and an iPhone closed
      // the page. All three corners carry the same value here, so the first does as well; guidebook 8.21)
      const pv = renderer.getContext().getExtension('WEBGL_provoking_vertex'); pv?.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL);
    } catch (e) {
      $('loadMsg').textContent = 'Sorry — this map needs WebGL, which is not available in this browser.';
      throw e;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.CustomToneMapping;   // ACES + film grade (atmosphere.js)
    renderer.toneMappingExposure = 0.62;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;   // (drawn when they have changed: shadowDue)
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;
    this.again = readAgain(cfg.id);   // (where the visitor was, if the page lost the graphics card and loaded itself again)
    watchLost(this, cfg.id);
    this.post = HDR ? new Post({ ao: this.fine, samples: this.coarse ? 2 : 4, mips: this.fine ? 6 : 5, stills: params.get('stills') !== '0' }) : null;

    const scene = this.scene = new THREE.Scene();
    const camera = this.camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.5, 40000);
    scene.add(camera);
    const controls = this.controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 1.15;
    controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
    controls.minDistance = 2;
    controls.maxDistance = cfg.maxDistance ?? 4200;
    controls.zoomToCursor = true;
    controls.screenSpacePanning = false;
    // "Reverse scroll" (a setting, remembered): a trackpad with natural scrolling zooms the
    // other way round. Pinches (ctrl + wheel) are left alone.
    try { this.reverseWheel = localStorage.getItem('reverse-wheel') === '1'; } catch (e) { this.reverseWheel = false; }
    const wheelEv = controls._customWheelEvent.bind(controls);
    controls._customWheelEvent = (e) => { const n = wheelEv(e); if (this.reverseWheel && !e.ctrlKey) n.deltaY = -n.deltaY; return n; };

    const { lat, lon, utcOffset, timeZone } = cfg.site;
    this.sky = new SkySystem(renderer, scene, { lat, lon, utcOffset, timeZone, shadowSize: quality === 'high' ? 4096 : 2048, wide: this.fine });
    this.sky.lazy = !this.STILL;
    if (cfg.fogDensity) this.sky.fog.density = cfg.fogDensity;

    this.state = {
      mode: 'orbit', era: 'today', xray: false, section: false, labels: true, selected: null, torch: false,
      toggles: { ...(cfg.toggles || {}) },
    };
    this.fly = null;
    this.panKeys = new Set();
    this.lastErr = 0;
    window.__app = this;

    addEventListener('error', (ev) => this.reportError('Script', ev.error || ev.message));
    addEventListener('unhandledrejection', (ev) => this.reportError('Script', ev.reason));
    renderer.debug.onShaderError = (gl, program, vs, fs) => {
      const log = (gl.getProgramInfoLog(program) || '') + ' ' + (gl.getShaderInfoLog(fs) || '') + ' ' + (gl.getShaderInfoLog(vs) || '');
      this.reportError('Graphics', log.trim() || 'shader failed to compile');
    };
    addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      this.lastOffset = -1;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  // ---------------------------------------------------------- site hooks --
  // Build the scene. Must set this.terrain (heightAt(x, z, detail)), this.ground
  // (the ground mesh, for picking) and this.section (a cutaway tool,
  // or null as at gatech; the old Giza spot's section.js, in the git history, shows the interface).
  async build(progress) { throw new Error('build() not implemented'); }   // eslint-disable-line no-unused-vars
  // resolves when everything slow (meshing in workers...) has finished; ?still waits for it
  stillReady() { return Promise.resolve(); }
  // walkable volumes, footprints and obstacles for an era
  configureWorld(world, era) {}                                    // eslint-disable-line no-unused-vars
  // origin { cx, baseY, cz } of a structure's local frame, and its name
  structFrame(id) { return { cx: 0, baseY: 0, cz: 0 }; }          // eslint-disable-line no-unused-vars
  structName(id) { return id; }
  // is an interior place visible in the current cutaway?
  interiorExposed(p) { return true; }                              // eslint-disable-line no-unused-vars
  // meshes that hide an interior's labels from a visitor walking inside
  interiorMeshes(id) { return []; }                                // eslint-disable-line no-unused-vars
  // is this point inside solid masonry (hides labels behind it)?
  solidAt(pt) { return false; }                                    // eslint-disable-line no-unused-vars
  // push an orbiting camera position out of solid masonry
  keepOutOfStone(p, margin = 1.5) {}                               // eslint-disable-line no-unused-vars
  // where to stand when switching to Walk near a structure (null: outdoors)
  walkSpawnNear() { return null; }
  // where to stand when there is nothing better
  walkDefault() { return { pos: new THREE.Vector3(0, this.terrain.standAt(0, 0), 0), yaw: 0 }; }
  applyEra(era) {}                                                 // eslint-disable-line no-unused-vars
  applyXray(on) {}                                                 // eslint-disable-line no-unused-vars
  applyToggle(name, on) {}                                         // eslint-disable-line no-unused-vars
  onSectionChange() {}
  // open an interior place up (cutaway or x-ray) and return { pos, target } to view it from
  viewInterior(p) { return this.viewFor(p); }
  // what a double-click can land on
  pickables() { return [this.ground]; }
  // interior lamps near the visitor: [{ x, y, z, l: { i, d } }]
  lamps(inside) { return []; }                                     // eslint-disable-line no-unused-vars
  // are interiors electrically lit (otherwise the torch comes on inside)?
  interiorLit() { return true; }
  // how enclosed an interior is (0 open to the sky .. 1 dark inside): eye adaptation
  interiorDepth(inside) { return 1; }                              // eslint-disable-line no-unused-vars
  labelVisible(p) { return true; }                                 // eslint-disable-line no-unused-vars
  labelClass(p) { return ''; }                                     // eslint-disable-line no-unused-vars
  // a number that changes when what casts shadows has changed (the year, a moving car): shadowDue
  shadowKey() { return 0; }
  // The sun's shadows are drawn again only when they have changed: the shadow pass draws every
  // caster a second time (a quarter of a phone's frame), and with the camera at rest, or turning
  // round one place, nothing in it has moved. Drawn again when the sun, the place looked at, its
  // size or the site's own key has changed; on a phone at most every third frame then (the
  // shadows stay right meanwhile: the picture and the matrix that reads it are of one moment);
  // and every half second whatever happens, for what this cannot see (a mesh that has just been
  // made). A test's frames (?still) always draw them.
  shadowDue(focus, radius, dt) {
    const S = this._shadow || (this._shadow = { f: new THREE.Vector3(), sun: new THREE.Vector3(), r: 0, key: NaN, n: 99, t: 9, cast: null });
    S.n++; S.t += dt;
    const sky = this.sky, cast = sky.sun.castShadow;
    const key = this.shadowKey();
    const changed = cast !== S.cast || key !== S.key || sky.sunDir.dot(S.sun) < 1 - 1e-7
      || Math.abs(radius - S.r) > 0.02 * S.r || focus.distanceToSquared(S.f) > (0.02 * radius) ** 2;
    const every = this.params.has('shadowEvery') ? parseInt(this.params.get('shadowEvery'), 10) || 1 : this.coarse || this.quality !== 'high' ? 3 : 1;
    // (a finger moving the map on a phone: the frames go to the map's own movement, and the
    // shadows follow at the half second)
    const busy = this.coarse && this.touchMap?.busy;
    if (!(this.STILL || (changed && S.n >= every && !busy) || S.t > (this.slow ? 1.5 : 0.5))) return false;
    S.f.copy(focus); S.sun.copy(sky.sunDir); S.r = radius; S.key = key; S.cast = cast; S.n = 0; S.t = 0;
    return true;
  }
  onFrame(dt) {}                                                   // eslint-disable-line no-unused-vars
  // the guided tour: return a list of stops (see shared/app/tour.js)
  tourStops(h) { return []; }                                      // eslint-disable-line no-unused-vars

  // what stands (the year): the sky's light is worked out again when it changes (skyvis.js)
  skyKey() { return 0; }
  // the picture: through the post pipeline (shared/engine/post.js), or straight to the screen
  draw(camera = this.camera, opt = {}) {
    if (!this.post) { this.renderer.render(this.scene, camera); return; }
    // (shafts of sunlight, on the better screens: strongest with the sun low)
    if (this.fine) { const S = this.sky.sunDir, up = THREE.MathUtils.smoothstep(S.y, 0.0, 0.08); (this.post.sun ??= new THREE.Vector4()).set(S.x, S.y, S.z, up * THREE.MathUtils.lerp(1.1, 0.25, THREE.MathUtils.smoothstep(S.y, 0.1, 0.6)) * (1 - this.sky.interior)); }
    this.post.night = 1 - THREE.MathUtils.smoothstep(this.sky.sunDir.y, -0.1, 0.12);
    { const y = this.sky.sunDir.y, s = THREE.MathUtils.smoothstep; this.post.warm = s(y, -0.06, 0.03) * (1 - s(y, 0.16, 0.56)); }
    this.post.render(this.renderer, this.scene, camera, opt);
  }

  // --------------------------------------------------------------- start --
  progress(p, msg) { if (!this.lost) window.__setProgress?.(p, msg); }
  // (so that the loading screen shows the step; but not for longer than a moment: with the graphics card busy a frame came four
  // seconds late, and the work that waited for it needs no frame)
  // (the graphics card lost while loading: the work stops here, and lost.js loads the page again or asks)
  nextFrame() { if (this.lost) return new Promise(() => {}); return new Promise((r) => { this.renderer?.getContext().flush(); requestAnimationFrame(() => r()); setTimeout(r, 40); }); }

  async start() {
    try { await this.init(); } catch (e) {
      console.error(e);
      if (this.lost) return;
      window.__error = String(e.stack || e);
      const m = $('loadMsg');
      if (m) m.textContent = 'Something went wrong while building the scene: ' + e.message;
    }
  }

  async init() {
    const { cfg, camera, controls, renderer, scene, state, params } = this;
    await this.build((p, msg) => this.progress(p, msg));

    // ---- walking and flying
    this.world = new WalkWorld(this.terrain);
    this.walk = new WalkController(camera, renderer.domElement, this.world, {
      joystickEl: $('joystick'),
      onLockChange: (locked) => this.ui?.setWalkHint(locked),
    });
    const B = cfg.bounds, m = cfg.fly?.margin ?? 600;
    this.flyer = new FlyController(camera, renderer.domElement, {
      groundAt: (x, z) => this.terrain.standAt(x, z),
      limit: (p) => {
        const g = this.terrain.standAt(p.x, p.z) + 2.5;
        if (p.y < g) p.y = g;
        if (!state.section && !state.xray) this.keepOutOfStone(p, 3);
      },
      joystickEl: $('joystick'),
      upEl: $('flyUp'), downEl: $('flyDown'),
      style: cfg.fly?.style, solid: cfg.fly?.style === 'block' ? (x, y, z) => this.solidAt(new THREE.Vector3(x, y, z)) : null,
      onLockChange: (locked) => this.ui?.setWalkHint(locked),
      bounds: { x0: B.x0 - m, x1: B.x1 + m, z0: B.z0 - m, z1: B.z1 + m, yMax: cfg.fly?.yMax ?? 2600 },
    });
    this.flyer.lockOnClick = cfg.fly?.lock !== false;
    this.flyer.reverseWheel = this.reverseWheel;
    this.setupWorld();

    // pooled point lights for interiors + a hand torch
    this.pool = [];
    for (let i = 0; i < 6; i++) {
      const l = new THREE.PointLight(0xffe2b8, 0, 12, 2);
      scene.add(l); this.pool.push(l);
    }
    const torch = this.torch = new THREE.SpotLight(0xffc98a, 0, 40, 0.55, 0.6, 2);
    torch.position.set(0.15, -0.15, 0); torch.target.position.set(0, -0.2, -2);
    camera.add(torch, torch.target);
    const fill = this.fill = new THREE.PointLight(0xffe4bd, 0, 9, 1.4);
    fill.position.set(0, 0.25, 0.3);
    camera.add(fill);

    // ---- labels
    const reservedIds = ['toolbar', 'sectionBar', 'tour', 'info', 'compass', 'homeBtn', 'placesBtn', 'places', 'settings', ...(cfg.reserved || [])];
    // (a name's tap; on a touch screen the map stays where it is, the card opens, and the place
    // is slid into view above the card if the card would cover it: a finger often taps a name
    // only to read about it, and a flight to the place's own view lost the map the visitor had)
    this.labels = new LabelLayer($('labels'), camera, {
      onSelect: (id, e) => {
        if (this.touchMap?.justDragged()) return;
        const touch = e?.pointerType ? e.pointerType === 'touch' : matchMedia('(pointer: coarse)').matches;
        if (!touch || this.state.mode !== 'orbit' || this.tour?.active) { this.selectPlace(id); return; }
        const p = this.placeById(id);
        this.selectPlace(id, { noMove: true });
        if (p && !this.isInterior(p)) { if (this.focusPlace) this.focusPlace(p); else this.revealPoint(this.placeWorldPos(p)); }
      },
      reserved: () => {
        const out = [];
        const tb = document.querySelector('.topbar');
        if (tb) { const r = tb.getBoundingClientRect(); out.push({ left: r.left, right: r.left + Math.min(r.width, 330), top: r.top, bottom: r.bottom + 4 }); }
        for (const id of reservedIds) {
          const el = $(id);
          if (!el || el.classList.contains('hidden') || el.offsetParent === null) continue;
          const r = el.getBoundingClientRect();
          if (r.width && r.height) out.push(r);
        }
        return out;
      },
    });
    this.setupLabels();

    // ---- UI and tour
    const act = {
      setMode: (m, o) => this.setMode(m, o), setEra: (e) => this.setEra(e), setXray: (on, o) => this.setXray(on, o),
      setSection: (on, o, mc) => this.setSection(on, o, mc), setLabels: (on) => this.setLabels(on), setTime: (h) => this.setTime(h),
      selectPlace: (id, o) => this.selectPlace(id, o), flyHome: () => this.flyHome(), setToggle: (n, on) => this.setToggle(n, on),
      setTorch: (on) => this.setTorch(on),
    };
    this.ui = createUI(this, act);
    this.tour = createTour(this, this.tourStops(this.tourHelpers()));
    this.walk.onUserMove = () => this.tour.userInterrupt();
    this.flyer.onUserMove = () => this.tour.userInterrupt();
    this.setupMapNavigation();
    // touch screens: map gestures (drag the ground, pinch, twist, tilt) where the spot asks for them
    if (cfg.touchMap) this.touchMap = new TouchMap(this);
    // the way back to the map (back.js): the phone's back gesture closes what is open, the last
    // opened first; a sheet at the foot of a phone's screen goes away when pulled down. The spot
    // adds its own layers (`spotLayers`)
    this.back = new Back();
    const shown = (id) => { const el = $(id); return !!el && !el.classList.contains('hidden'); };
    this.backLayers = [
      { id: 'welcome', el: () => $('welcome'), open: () => shown('welcome'), close: () => $('welcome')?.classList.add('hidden') },
      { id: 'walk', open: () => state.mode === 'walk', close: () => this.setMode('orbit') },
      { id: 'fly', open: () => state.mode === 'fly', close: () => this.setMode('orbit') },
      { id: 'tour', open: () => !!this.tour?.active, close: () => this.tour.stop() },
      { id: 'places', el: () => $('places'), open: () => innerWidth <= 860 && !!$('places')?.classList.contains('open'), close: () => this.ui.togglePlaces(false) },
      { id: 'info', el: () => $('info'), open: () => shown('info'), close: () => this.ui.hideInfo() },
      { id: 'menu', el: () => $('settings'), open: () => shown('settings'), close: () => this.ui.closeMore() },
      { id: 'help', el: () => $('help'), open: () => shown('help'), close: () => this.ui.showHelp(false) },
      { id: 'photo', open: () => document.body.classList.contains('lb-open'), close: () => document.querySelector('#lightbox .lb-close')?.click() },
    ];
    // (a spot's own layers, the yearbook say, follow the shell's: `spotLayers`, the same form)
    this.backWatch = watchLayers(this.back, [...this.backLayers, ...(this.spotLayers?.() || [])]);
    // (a phone's card: pulled up, it opens whole; pulled down, a whole card goes back to short and a
    // short one away)
    if ($('info')) swipeToClose($('info'), () => this.ui.hideInfo(), { grow: () => this.ui.growInfo(), shrink: () => this.ui.shrinkInfo() });
    if ($('places')) swipeToClose($('places'), () => this.ui.togglePlaces(false), { when: () => innerWidth <= 860 && $('places').classList.contains('open') });

    // ---- initial view
    const views = { ...cfg.views };
    // tall phone screens get their own overview
    if (camera.aspect < 0.8 && views.portrait) views.default = views.portrait;
    const [cp, ct] = views[params.get('view')] || views.default;
    camera.position.set(...cp); controls.target.set(...ct); controls.update();
    this.home = { pos: new THREE.Vector3(...views.default[0]), target: new THREE.Vector3(...views.default[1]) };
    // (a spot may open on a view of its own making, e.g. what stood in the year shown)
    if (!params.get('view')) this.startView?.(params);
    // (the time of day set earlier in this visit comes back after a reload)
    let keptT = NaN;
    try { keptT = parseFloat(sessionStorage.getItem(`${cfg.id}-time`)); } catch (e) { /* ignore */ }
    this.setTime(Number.isFinite(this.again?.hours) ? this.again.hours : params.has('t') ? parseFloat(params.get('t')) : Number.isFinite(keptT) ? keptT : (cfg.hour ?? 15.5));
    if (params.get('era') === 'built') this.setEra('built');
    if (params.get('xray')) this.setXray(true);
    if (params.get('section')) {
      const [tg, pl, off] = params.get('section').split(',');
      this.setSection(true, { target: tg || cfg.section?.target, plane: pl || cfg.section?.plane || 'x', offset: off !== undefined && off !== '' ? parseFloat(off) : undefined }, !params.get('view'));
    }
    if (params.get('place')) this.selectPlace(params.get('place'), { instant: true });
    if (params.get('walk')) {
      const p = this.placeById(params.get('walk'));
      if (p) this.enterWalkAt(p);
    }
    if (this.again) { this.cancelFly(); camera.position.set(...this.again.pos); controls.target.set(...this.again.target); controls.update(); }
    this.sky.updateEnvironment();
    // compile the shaders behind the loading screen: the first frame otherwise stalls on them
    // after the screen has said "Ready" (seconds on a phone)
    this.progress(0.97, 'Preparing the first view');
    // (made for the target the picture is drawn into: a program for the screen is another program, and until 29 December 2026
    // every one of them was built twice, the second time one by one on the first frame)
    this.beforeView?.();
    this.post?.prepare(this.renderer);
    const compiled = this.renderer.compileAsync && Promise.all([this.renderer.compileAsync(this.scene, this.camera), this.compileShadows()]);
    this.renderer.setRenderTarget(null);
    try { await Promise.race([compiled, new Promise((r) => setTimeout(r, 20000))]); } catch (e) { /* the first frame compiles them */ }
    if (this.lost) return;
    this.progress(1, 'Ready');
    setTimeout(() => $('loading').classList.add('done'), 150);
    if (params.has('still')) await Promise.race([this.stillReady(), new Promise((r) => setTimeout(r, 90000))]);
    window.__ready = true;
    this.startLoop();
    // (how smoothly it runs, on the device itself: ?fps=1 a read-out, ?bench the fixed views; fps.js)
    if (params.has('fps') || params.has('bench')) startMeter(this, params);
    if (params.has('tour')) this.tour.start(parseInt(params.get('tour'), 10) - 1 || 0);
    else if (cfg.welcome !== false && !params.has('bench')) this.ui.maybeShowWelcome();
  }

  // the shadows' own programs, which compile() leaves out: each caster for a moment in the material the shadow map will give it
  compileShadows() {
    const R = this.renderer, SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, was = [], plain = {};
    if (!R.shadowMap.enabled) return null;
    this.scene.traverse((o) => {
      if (!o.isMesh || !o.castShadow || Array.isArray(o.material)) return;
      const m = o.material, side = m.shadowSide ?? SIDE[m.side], d = o.customDepthMaterial || (m.alphaTest > 0 ? null : (plain[side] ??= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side })));
      if (!d) return;
      d.side = side; was.push([o, m]); o.material = d;
    });
    const casters = new THREE.Scene(); casters.children = was.map(([o]) => o);      // (borrowed: their parent stays)
    casters.traverse = (f) => { for (const [o] of was) f(o); }; casters.traverseVisible = () => {};   // (no lights: the shadow map is drawn before they are set up)
    try { return R.compileAsync(casters, this.camera); } finally { for (const [o, m] of was) o.material = m; }
  }

  setupWorld() { this.configureWorld(this.world, this.state.era); }

  // -------------------------------------------------------------- places --
  placeById(id) { return this.places.find((q) => q.id === id); }
  isInterior(p) { return !!p.struct && !p.exterior; }

  placeWorldPos(p, out = new THREE.Vector3()) {
    if (p.struct && p.local) {
      const F = this.structFrame(p.struct);
      return out.set(F.cx + p.local[0], F.baseY + p.local[1], F.cz + p.local[2]);
    }
    const [x, y, z] = p.world;
    return out.set(x, y === null ? this.terrain.standAt(x, z) + 4 : y, z);
  }

  setupLabels() {
    const { labels, state, camera, cfg } = this;
    const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
    // outdoors: hidden behind the ground or solid masonry
    const occluded = (pos, cam) => {
      const d = pos.distanceTo(cam);
      const n = 40;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        if (d * (1 - t) < 8) break;
        tmp.lerpVectors(cam, pos, t);
        if (tmp.y < this.terrain.standAt(tmp.x, tmp.z) - 1.5) return true;
        if (this.solidAt(tmp)) return true;
      }
      return false;
    };
    // walking inside: hidden behind the walls
    const ray = new THREE.Raycaster();
    const dirV = new THREE.Vector3();
    const insideBlocked = (p, pos, cam) => {
      if (state.mode !== 'walk') return false;
      const d = pos.distanceTo(cam);
      dirV.subVectors(pos, cam).divideScalar(d);
      ray.set(cam, dirV); ray.far = Math.max(0.1, d - 0.6);
      return ray.intersectObjects(this.interiorMeshes(p.struct), false).length > 0;
    };
    const short = cfg.shortNames || {};
    for (const p of this.places) {
      const interior = this.isInterior(p);
      const it = labels.add({
        id: p.id, text: p.name, short: short[p.id] || p.name.replace(/\s*\(.*\)\s*$/, ''), kind: p.kind, prio: p.prio,
        getPos: (out) => this.placeWorldPos(p, out),
        maxDist: p.prio === 1 ? 9000 : p.prio === 2 ? 1700 : 520,
        occlusion: interior ? (pos, cam) => insideBlocked(p, pos, cam) : occluded,
        visible: () => {
          if (p.era && p.era !== state.era) return false;
          if (!this.labelVisible(p)) return false;
          if (interior) {
            if (state.mode === 'walk') return this.walk.inside === p.struct && camera.position.distanceTo(this.placeWorldPos(p, tmp2)) < 30;
            if (state.xray) return true;
            if (state.section && this.section.target === p.struct) return this.interiorExposed(p);
            return false;
          }
          if (state.mode === 'walk' && this.walk.inside) return false;
          return true;
        },
      });
      const cls = this.labelClass(p);
      if (cls) it.el.classList.add(cls);
    }
  }

  // ------------------------------------------------------------- actions --
  setMode(mode, opts = {}) {
    const { state, walk, flyer, controls, camera } = this;
    if (mode === state.mode && !opts.force) return;
    const prev = state.mode;
    this.cancelFly();
    if (prev === 'fly' && mode !== 'fly') { flyer.disable(); this.aimAhead(); }
    if (mode === 'walk') {
      state.mode = mode;
      controls.enabled = false;
      if (state.section) this.setSection(false, { instant: true });
      if (state.xray) this.setXray(false, { instant: true });
      const sp = this.walkSpawn();
      walk.enable(sp.pos, sp.yaw, 0);
      camera.near = 0.05; camera.updateProjectionMatrix();
    } else if (mode === 'fly') {
      state.mode = mode;
      controls.enabled = false;
      if (prev === 'walk') {
        walk.disable(); walk.inside = null; this.sky.setInterior(0);
        camera.position.y += this.flyer.style === 'block' ? 2 : 30;   // take off from where you stood
      }
      flyer.enable();
    } else {
      state.mode = mode;
      controls.enabled = true;
      if (prev === 'walk') {
        const wasInside = walk.inside;
        walk.disable();
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        controls.target.copy(camera.position).addScaledVector(fwd, 30);
        walk.inside = null;
        this.sky.setInterior(0);
        if (wasInside) this.setSection(true, { target: wasInside });
      }
    }
    this.ui.syncMode(mode);
  }

  // After free flight, orbit about a point straight ahead (keeping the view
  // exactly as it is): where the line of sight meets the ground, or a few
  // hundred metres out if it never does.
  aimAhead() {
    const { camera, controls } = this;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const p = camera.position.clone();
    const h = Math.max(5, p.y - this.terrain.standAt(p.x, p.z));
    const far = THREE.MathUtils.clamp(h * 3, 150, 1200);
    let d = far;
    const step = Math.max(2, h * 0.05);
    for (let s = step; s < far; s += step) {
      const q = p.clone().addScaledVector(fwd, s);
      if (q.y <= this.terrain.standAt(q.x, q.z)) { d = s; break; }
    }
    controls.target.copy(p).addScaledVector(fwd, d);
    controls.update();
  }

  // Where to put the visitor when they switch to Walk.
  walkSpawn() {
    const near = this.walkSpawnNear();
    if (near) return near;
    // outdoors: stand where we were looking, facing the same way
    const { camera, controls } = this;
    const t = controls.target;
    const fwd = t.clone().sub(camera.position).setY(0);
    const yaw = fwd.lengthSq() > 1e-6 ? Math.atan2(-fwd.x, -fwd.z) : 0;
    if (camera.position.distanceTo(t) < 900) {
      for (let r = 0; r <= 60; r += 6) {
        for (let k = 0; k < (r ? 8 : 1); k++) {
          const a = (k / 8) * Math.PI * 2;
          const x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r;
          const y = this.terrain.standAt(x, z);
          if (this.world.fits(x, z, y)) return { pos: new THREE.Vector3(x, y, z), yaw };
        }
      }
    }
    return this.walkDefault();
  }

  enterWalkAt(p) {
    const { state, controls, camera } = this;
    let pos, yaw = 0;
    if (p.era && p.era !== state.era) this.setEra(p.era);   // e.g. a modern tunnel only exists today
    if (p._direct) { pos = p._direct.pos.clone(); yaw = p._direct.yaw; }
    else if (p.walk?.local && p.struct) {
      const F = this.structFrame(p.struct);
      pos = new THREE.Vector3(F.cx + p.walk.local[0], F.baseY + p.walk.local[1], F.cz + p.walk.local[2]);
      yaw = -THREE.MathUtils.degToRad(p.walk.yaw || 0);
    } else {
      const target = this.placeWorldPos(p);
      const view = p.view || { yaw: 0, dist: 40 };
      const a = THREE.MathUtils.degToRad(view.yaw || 0);
      const d = Math.min(Math.max((view.dist || 40) * 0.5, 18), 160);
      pos = new THREE.Vector3(target.x + Math.sin(a) * d, 0, target.z - Math.cos(a) * d);
      for (let k = 0; k < 14 && !this.world.fits(pos.x, pos.z, this.terrain.standAt(pos.x, pos.z)); k++) {
        pos.x += Math.sin(a) * 6; pos.z -= Math.cos(a) * 6;
      }
      pos.y = this.terrain.standAt(pos.x, pos.z);
      yaw = Math.atan2(-(target.x - pos.x), -(target.z - pos.z));
    }
    this.cancelFly();
    if (state.mode === 'fly') this.flyer.disable();
    if (state.section) this.setSection(false, { instant: true });
    if (state.xray) this.setXray(false, { instant: true });
    this.cancelFly();
    if (state.mode !== 'walk') {
      state.mode = 'walk'; controls.enabled = false; this.ui.syncMode('walk');
      camera.near = 0.05; camera.updateProjectionMatrix();
    }
    this.walk.enable(pos, yaw, 0);
  }

  // walk from a world position, facing yawDeg (0 = north, 90 = west...)
  walkFrom(pos, yawDeg) {
    pos.y = this.terrain.standAt(pos.x, pos.z);
    this.enterWalkAt({ walk: null, world: [pos.x, pos.y, pos.z], view: { yaw: 0, dist: 0 }, _direct: { pos, yaw: -THREE.MathUtils.degToRad(yawDeg) } });
  }

  setEra(era) {
    const { state } = this;
    if (era === state.era) return;
    state.era = era;
    this.applyEra(era);
    if (this.section) {
      this.section.era = era;
      if (state.section) this.section.update();
    }
    if (state.xray) this.applyXray(true);
    this.setupWorld();
    if (state.mode === 'walk' && !this.world.resolve(this.walk.feet, 0, 0)) {
      const [x, z] = this.cfg.walkFallback || [0, 0];
      this.walk.enable(new THREE.Vector3(x, this.terrain.standAt(x, z), z), this.walk.yaw, 0);
    }
    this.ui.syncEra(era);
  }

  setXray(on, { instant = false } = {}) {
    const { state, controls } = this;
    if (on === state.xray) return;
    state.xray = on;
    if (on && state.section) this.setSection(false);
    if (!on && !state.section && !instant && state.mode === 'orbit') { const exit = this.exitPoint(); if (exit) this.flyTo(exit, controls.target.clone(), 1100); }
    this.applyXray(on);
    this.ui.syncXray(on);
  }

  // Where to put the camera so that it is clear of the stone: straight back
  // along the line of sight from wherever it is now. null if already outside.
  exitPoint() {
    const { camera, controls } = this;
    const q = camera.position.clone();
    this.keepOutOfStone(q);
    if (q.distanceToSquared(camera.position) < 0.01) return null;
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.y < 0.15) { dir.y = 0.15; dir.normalize(); }
    const p = camera.position.clone(), t = new THREE.Vector3();
    for (let i = 0; i < 300; i++) {
      p.addScaledVector(dir, 2);
      this.keepOutOfStone(t.copy(p), 6);
      if (t.distanceToSquared(p) < 1e-4) return p.addScaledVector(dir, 70 * this.fitScale());   // and far enough to see it
    }
    return q;
  }

  setSection(on, opts = {}, moveCamera = true) {
    const { section, state, controls } = this;
    let flyP = Promise.resolve();
    if (!section) return flyP;                  // a spot without a cutaway
    if (on) {
      if (state.xray) this.setXray(false);
      if (state.mode === 'walk') this.setMode('orbit');
      const target = opts.target || section.target;
      const plane = opts.plane || section.plane;
      let offset = opts.offset;
      if (offset === undefined) offset = (opts.target || opts.plane || !state.section) ? section.defaultOffset(target, plane) : section.offset;
      try {
        section.set({ era: state.era, flip: opts.flip ?? section.flip, target, plane, offset });
        if (!section.enabled) section.setEnabled(true);
      } catch (e) {
        this.reportError('Cutaway', e);
        state.section = false;
        if (section.enabled) section.setEnabled(false);
        this.ui.syncSection(false);
        return flyP;
      }
      state.section = true;
      if (moveCamera) {
        const vp = section.viewpoint();
        const tgt = new THREE.Vector3(...vp.target);
        const pos = new THREE.Vector3(...vp.pos).sub(tgt).multiplyScalar(this.fitScale()).add(tgt);
        flyP = this.flyTo(pos, tgt);
      }
    } else if (state.section) {
      state.section = false;
      // Cut views often put the camera where the removed half of the stone
      // would be. Back out of it first, with the cut still showing, and only
      // close the stone once the camera is outside.
      const exit = !state.xray && !opts.instant && state.mode === 'orbit' ? this.exitPoint() : null;
      if (exit) {
        flyP = this.flyTo(exit, controls.target.clone(), 1100, { free: true });
        flyP.then(() => { if (!state.section) section.setEnabled(false); this.onSectionChange(); });
      } else section.setEnabled(false);
    }
    this.onSectionChange();
    this.ui.syncSection(state.section);
    return flyP;
  }

  setLabels(on) { this.state.labels = on; this.labels.setEnabled(on); this.ui.syncLabels(on); }
  setToggle(name, on) { this.state.toggles[name] = on; this.applyToggle(name, on); }
  setTorch(on) { this.state.torch = on; this.ui.toast(on ? 'Torch on' : 'Torch off'); }
  // what comes back after the graphics card was lost (lost.js): the view, as the map shows it (a walk or a flight comes back as the map from
  // the same spot), and the hour; a site adds its own
  keepAgain() {
    const { camera, controls } = this, pos = camera.position, map = this.state.mode === 'orbit';
    const target = map ? controls.target : camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(40).add(pos);
    return { pos: pos.toArray(), target: target.toArray(), hours: this.sky.hours };
  }
  setTime(h) { this.sky.setLocalTime(h); this.ui?.syncTime(h); }

  // -------------------------------------------------------- camera moves --
  flyTo(pos, target, ms = 1600, { free = false } = {}) {
    const { camera, controls } = this;
    if (this.fly) this.fly.done();
    const t0 = controls.target.clone(), t1 = target.clone();
    const o0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(t0));
    const o1 = new THREE.Spherical().setFromVector3(pos.clone().sub(t1));
    o0.radius = Math.max(o0.radius, 0.5); o1.radius = Math.max(o1.radius, 0.5);
    let dTheta = o1.theta - o0.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));        // the short way round
    const travel = t0.distanceTo(t1);
    // long trips rise up and come back down, so the destination is seen coming
    const bump = free ? 0 : Math.min(0.8, (travel / Math.max(o0.radius, o1.radius, 40)) * 0.2);
    const zoom = Math.abs(Math.log(o1.radius / o0.radius));
    const dur = free ? ms : THREE.MathUtils.clamp(800 + 560 * Math.log2(1 + travel / 120) + 300 * zoom + Math.abs(dTheta) * 260, 900, Math.max(ms, 3600));
    return new Promise((resolve) => {
      this.fly = { t0, t1, o0, o1, dTheta, bump, ms: dur, start: performance.now(), free, done: resolve };
      if (this.STILL) { camera.position.copy(pos); controls.target.copy(target); this.fly = null; controls.update(); resolve(); }
    });
  }

  stepFly(now) {
    const { camera, controls } = this;
    const f = this.fly;
    const t = Math.min(1, (now - f.start) / f.ms);
    const e = t * t * t * (t * (t * 6 - 15) + 10);                    // smootherstep
    controls.target.lerpVectors(f.t0, f.t1, e);
    const r = Math.exp(THREE.MathUtils.lerp(Math.log(f.o0.radius), Math.log(f.o1.radius), e)) * (1 + f.bump * Math.sin(Math.PI * e));
    const phi = THREE.MathUtils.clamp(THREE.MathUtils.lerp(f.o0.phi, f.o1.phi, e) - Math.min(0.35, f.bump * 0.4) * Math.sin(Math.PI * e), 0.02, Math.PI - 0.02);
    this._sph = this._sph || new THREE.Spherical();
    this._sph.set(r, phi, f.o0.theta + f.dTheta * e);
    camera.position.setFromSpherical(this._sph).add(controls.target);
    camera.lookAt(controls.target);
    if (t >= 1) { this.fly = null; f.done(); }
  }

  cancelFly() { if (this.fly) { this.fly.done(); this.fly = null; } }
  // the move ends at once where it was going (a tap on the map during a tour's move)
  finishFly() { if (this.fly) { this.fly.start = -1e12; this.stepFly(performance.now()); } }

  // On phones a tall portrait view sees little sideways: back off so the subject fits.
  fitScale() { return Math.max(1, 0.9 / Math.max(0.2, this.camera.aspect)); }

  // fly to one of the config's named views (portrait screens get the portrait one)
  flyToView(name) {
    const v = this.cfg.views;
    if (name === 'default' && this.camera.aspect < 0.8 && v.portrait) name = 'portrait';
    const [p, t] = v[name] || v.default;
    const pos = new THREE.Vector3(...p), tgt = new THREE.Vector3(...t);
    if (name !== 'portrait' && !this.cfg.noFitViews?.includes(name)) pos.sub(tgt).multiplyScalar(this.fitScale()).add(tgt);
    return this.flyTo(pos, tgt);
  }

  // On a phone a card covers the foot of the screen: if what was just picked is under it, or off
  // the screen, slide the map just enough to show it above the card (the distance, the heading
  // and the tilt kept); if it is in view, the map does not move.
  revealPoint(p) {
    if (!p || this.state.mode !== 'orbit' || this.tour?.active || this.STILL) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const cam = this.camera.clone();
      cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const W = innerWidth, H = innerHeight;
      const cover = this.ui.bottomCover(), lift = this.ui.bottomLift();      // (applyViewOffset raises the picture by this)
      // the free band: from the foot of the view chips (where they run along the top) to the card
      const chips = document.getElementById('viewChips')?.getBoundingClientRect();
      const top = chips && chips.height && chips.bottom < H * 0.4 ? chips.bottom + 12 : Math.min(H * 0.3, 150), bottom = H - cover - 16;
      const s = p.clone().project(cam);
      const sx = (s.x + 1) / 2 * W, sy = (1 - s.y) / 2 * H - lift;
      if (s.z < 1 && sx > 16 && sx < W - 16 && sy > top && sy < bottom) return;
      const want = new THREE.Vector2(sx > 16 && sx < W - 16 ? sx : W / 2, top + (bottom - top) * 0.45 + lift);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((want.x / W) * 2 - 1, -(want.y / H) * 2 + 1), cam);
      const hit = new THREE.Vector3();
      if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -p.y), hit)) return;
      const d = p.clone().sub(hit); d.y = 0;
      if (d.length() > 4000) return;
      this.flyTo(this.camera.position.clone().add(d), this.controls.target.clone().add(d), 550, { free: true });
    }));
  }

  // The part of the screen that the panels leave free: a card (a sheet at the foot of a phone's
  // screen, a panel at the side of a wide one), the places list, the bars along the top and the
  // foot. A panel across about half the width or more cuts the top or the foot, another of some
  // size (a card, the list) a side; what is small (a round button, the site's name) cuts nothing.
  freeRect() {
    const W = innerWidth, H = innerHeight;
    let x0 = 0, x1 = W, y0 = 0, y1 = H;
    const els = [document.querySelector('.topbar'), ...['toolbar', 'tour', 'info', 'places', ...(this.cfg.reserved || [])].map((id) => document.getElementById(id))];
    for (const el of els) {
      if (!el || el.classList.contains('hidden')) continue;
      const r = el.getBoundingClientRect();
      const l = Math.max(0, r.left), rt = Math.min(W, r.right), t = Math.max(0, r.top), b = Math.min(H, r.bottom);
      if (rt - l < 8 || b - t < 8) continue;
      if (rt - l > W * 0.45) { if ((t + b) / 2 < H / 2) y0 = Math.max(y0, b); else y1 = Math.min(y1, t); }
      else if (b - t > 150 && rt - l > 200) { if ((l + rt) / 2 < W / 2) x0 = Math.max(x0, rt); else x1 = Math.min(x1, l); }
    }
    x0 += 12; x1 -= 12; y0 += 12; y1 -= 12;
    if (x1 - x0 < 120) { x0 = 12; x1 = W - 12; }
    if (y1 - y0 < 120) { y0 = 12; y1 = H - 12; }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  // The map comes to hover over a thing that was picked (a building: its middle `c`, the radius
  // `R` of its plan, its height `top`): quickly, well under a second, with no rise on the way, to
  // a view from above (27 to 48 degrees; the visitor's own tilt where it is within that), the
  // compass direction kept, the thing in the middle of the part of the screen left free by the
  // card and the bars (freeRect), at most 0.8 of that part's width and 0.95 of its height. A view
  // that is already between 0.85 and 1.15 of that distance keeps its distance. A press, a pinch
  // or the wheel during the move takes over (cancelFly, as for every flight).
  focusOn(c, R, { az = null, top = 0 } = {}) {
    const { camera, controls, state } = this;
    // (not under a drag or a pinch that has begun; a mouse's click is still "down" here)
    if (!c || state.mode !== 'orbit' || this.tour?.active || (this.touchMap?.pts.size && this.touchMap.moved >= 6)) return;
    const W = innerWidth, H = innerHeight, F = this.freeRect();
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const rad = THREE.MathUtils.degToRad;
    // (lower than before 22 December 2026, when it was 35 to 65 above the ground: from 27 to 48
    // the campus behind the building shows too; the owner: "better camera angles, to see campus more")
    const phi = THREE.MathUtils.clamp(s.phi, rad(42), rad(63));
    const f = (H / 2) / Math.tan(rad(camera.fov) / 2);              // (pixels for a metre, a metre away)
    // (across the screen it is 2R wide; up the screen its plan is foreshortened and its height added)
    // (closer since that day, 0.8 of the free width and 0.95 of its height, not 0.6 and 0.8:
    // "zoom out less on click of building". Nearer than 0.85 of the fit a large building was cut off)
    const want = f * Math.max((2 * R) / (0.8 * F.w), (2 * R * Math.cos(phi) + top * Math.sin(phi)) / (0.95 * F.h));
    const d = THREE.MathUtils.clamp(s.radius > want * 0.85 && s.radius < want * 1.15 ? s.radius : want, Math.max(controls.minDistance, 20), controls.maxDistance);
    // the camera that looks straight at it from there, then slid so that it shows in the middle
    // of the free part (the picture is raised by the lift above a phone's card: applyViewOffset)
    const cam = camera.clone();
    cam.clearViewOffset();
    cam.position.setFromSpherical(new THREE.Spherical(d, phi, az ?? s.theta)).add(c);
    cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const pos = cam.position.clone(), target = c.clone();
    const ray = new THREE.Raycaster(), hit = new THREE.Vector3();
    ray.setFromCamera(new THREE.Vector2(((F.x + F.w / 2) / W) * 2 - 1, -((F.y + F.h / 2 + this.ui.bottomLift()) / H) * 2 + 1), cam);
    if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -c.y), hit)) {
      const sh = c.clone().sub(hit); sh.y = 0;
      if (sh.length() < d * 2) { pos.add(sh); target.add(sh); }
    }
    const travel = controls.target.distanceTo(target);
    return this.flyTo(pos, target, 420 + Math.min(380, 130 * Math.log2(1 + travel / Math.max(d, 60))), { free: true });
  }

  flyHome() {
    const { state } = this;
    if (state.mode !== 'orbit') this.setMode('orbit');
    if (state.section) this.setSection(false, { instant: true });
    if (state.xray) this.setXray(false, { instant: true });
    this.ui.hideInfo();
    const portrait = this.camera.aspect < 0.8 && this.cfg.views.portrait;
    const [p, t] = portrait ? this.cfg.views.portrait : [this.home.pos.toArray(), this.home.target.toArray()];
    this.flyTo(new THREE.Vector3(...p), new THREE.Vector3(...t));
  }

  viewFor(p) {
    const anchor = this.placeWorldPos(p);
    const v = p.view || { dist: 80, yaw: 30, pitch: 20 };
    const target = anchor.clone();
    if (v.ty) target.y += v.ty;
    const yaw = THREE.MathUtils.degToRad(v.yaw ?? 30), pitch = THREE.MathUtils.degToRad(v.pitch ?? 20);
    const dist = v.dist * (v.look ? 1 : this.fitScale());
    const pos = new THREE.Vector3(
      target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      target.y + Math.sin(pitch) * dist,
      target.z - Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    if (v.look) {
      target.set(...v.look);
      // narrow screens: step back along the line of sight so the whole scene fits
      const k = Math.min(1.7, this.fitScale() * 0.85);
      if (k > 1) pos.sub(target).multiplyScalar(k).add(target);
    }
    const gy = this.terrain.standAt(pos.x, pos.z) + 3;
    if (pos.y < gy) pos.y = gy;
    return { pos, target };
  }

  selectPlace(id, opts = {}) {
    const { state, camera, controls } = this;
    const p = this.placeById(id);
    if (!p) return Promise.resolve();
    state.selected = id;
    this.labels.select(id);
    if (!opts.silent) this.ui.showInfo(p);
    if (opts.noMove) return Promise.resolve();
    if (this.tour?.active && !opts.silent) this.tour.stop();
    if (p.era && p.era !== state.era) this.setEra(p.era);
    if (state.mode === 'fly') this.setMode('orbit');
    const interior = this.isInterior(p);
    if (state.mode === 'walk') {
      if (p.walk || !interior) this.enterWalkAt(p);
      return Promise.resolve();
    }
    if (!interior) {
      if (state.section) this.setSection(false, { instant: true });
      if (state.xray) this.setXray(false, { instant: true });
    }
    const { pos, target } = interior ? this.viewInterior(p) : this.viewFor(p);
    if (opts.instant || this.STILL) { camera.position.copy(pos); controls.target.copy(target); controls.update(); return Promise.resolve(); }
    return this.flyTo(pos, target);
  }

  // ------------------------------------------------------- tour helpers --
  tourHelpers() {
    const app = this;
    return {
      // show a place (opening a cutaway for interior places)
      place: (id) => async () => {
        const p = app.placeById(id);
        if (app.state.mode !== 'orbit') app.setMode('orbit');
        if (!app.isInterior(p)) { app.setSection(false); app.setXray(false); }
        await app.selectPlace(id, { silent: true });
      },
      // fly to a named view from the config, optionally in another era
      view: (name, opts = {}) => async () => {
        if (app.state.mode !== 'orbit') app.setMode('orbit');
        app.setSection(false); app.setXray(false);
        if (opts.era) app.setEra(opts.era);
        await app.flyToView(name);
      },
      // walk a route: start (world Vector3), facing yawDeg, through world points
      walkPath: (start, yawDeg, pts, { speed = 3.0, era, flyIn = false } = {}) => async () => {
        app.setSection(false); app.setXray(false);
        if (era && app.state.era !== era) app.setEra(era);
        const s = start;
        if (app.state.mode !== 'walk' || app.walk.feet.distanceTo(new THREE.Vector3(s.x, app.walk.feet.y, s.z)) > 3) {
          // outdoors, glide down to eye level first, so the walk starts without a cut
          if (flyIn) {
            if (app.state.mode !== 'orbit') app.setMode('orbit');
            const yaw = -THREE.MathUtils.degToRad(yawDeg);
            const eye = new THREE.Vector3(s.x, app.terrain.standAt(s.x, s.z) + 1.62, s.z);
            await app.flyTo(eye, eye.clone().add(new THREE.Vector3(-Math.sin(yaw) * 12, 0, -Math.cos(yaw) * 12)));
          }
          app.walkFrom(s.clone(), yawDeg);
        }
        await app.walk.autoWalk(pts, { speed });
      },
      cutaway: (opts) => async () => {
        if (app.state.mode !== 'orbit') app.setMode('orbit');
        await app.setSection(true, opts);
      },
    };
  }

  // ------------------------------------------------------ map navigation --
  // Keep the orbit centre on the map, pan with the keyboard, and double-click
  // (or double-tap) anywhere to fly there.
  clampTarget() {
    const { controls, camera, cfg } = this;
    const B = cfg.bounds;
    const t = controls.target;
    const x = THREE.MathUtils.clamp(t.x, B.x0, B.x1), z = THREE.MathUtils.clamp(t.z, B.z0, B.z1);
    if (x !== t.x || z !== t.z) { camera.position.x += x - t.x; camera.position.z += z - t.z; t.x = x; t.z = z; }
    const g = this.terrain.standAt(t.x, t.z);
    const y = THREE.MathUtils.clamp(t.y, g - 60, g + 320);
    if (y !== t.y) t.y += (y - t.y) * 0.15;      // ease, never jolt the camera
  }

  panByKeys(dt) {
    const { panKeys, controls, camera } = this;
    if (!panKeys.size || !controls.enabled) return;
    let f = 0, r = 0;
    if (panKeys.has('KeyW') || panKeys.has('ArrowUp')) f += 1;
    if (panKeys.has('KeyS') || panKeys.has('ArrowDown')) f -= 1;
    if (panKeys.has('KeyA') || panKeys.has('ArrowLeft')) r -= 1;
    if (panKeys.has('KeyD') || panKeys.has('ArrowRight')) r += 1;
    if (!f && !r) return;
    this.cancelFly();
    const fwd = new THREE.Vector3().copy(controls.target).sub(camera.position); fwd.y = 0;
    if (fwd.lengthSq() < 1e-6) return;
    fwd.normalize();
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const k = camera.position.distanceTo(controls.target) * 0.9 * dt;
    const d = fwd.multiplyScalar(f * k).addScaledVector(right, r * k);
    controls.target.add(d); camera.position.add(d);
  }

  setupMapNavigation() {
    const { renderer, state, panKeys, camera, controls } = this;
    const dom = renderer.domElement;
    addEventListener('keydown', (e) => {
      if (state.mode !== 'orbit' || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) { panKeys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); }
    });
    addEventListener('keyup', (e) => panKeys.delete(e.code));
    addEventListener('blur', () => panKeys.clear());
    const ray = new THREE.Raycaster();
    const focusAt = (cx, cy) => {
      if (state.mode !== 'orbit') return;
      const r = dom.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(this.pickables(), true).find((h) => h.object.visible);
      if (!hit) return;
      const off = camera.position.clone().sub(controls.target);
      const d = THREE.MathUtils.clamp(off.length() * 0.55, 30, 900);
      off.setLength(d);
      const pos = hit.point.clone().add(off);
      const gy = this.terrain.standAt(pos.x, pos.z) + 3;
      if (pos.y < gy) pos.y = gy;
      this.flyTo(pos, hit.point);
    };
    dom.addEventListener('dblclick', (e) => focusAt(e.clientX, e.clientY));
    // A finger's taps on the map, told apart here: two quick ones zoom in where they are; one
    // alone, once no second has followed, goes to the spot (`onMapTap`: a building's card, or a
    // tap on open ground putting away what is open). Before, the first tap of two opened a card
    // and flew the camera to the building, and the second then zoomed: the map jumped twice.
    // A finger that was part of a gesture of two (the other one on the map, on a name or on a
    // button) is not a tap: every finger on the screen is counted, on the whole window. (Timings
    // use when each touch happened, event.timeStamp, not when it was handled.)
    let last = null, single = 0, multi = false, down = null;
    const fingers = new Set();
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.isPrimary) { fingers.clear(); multi = false; }     // (the first finger of a new touch: none is left over)
      fingers.add(e.pointerId);
      if (fingers.size > 1) { multi = true; down = null; last = null; clearTimeout(single); }
    }, true);
    dom.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' || fingers.size > 1) return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    });
    const lift = (e) => {
      if (e.pointerType !== 'touch' || !fingers.delete(e.pointerId)) return;
      const d = down, wasMulti = multi;
      if (!fingers.size) multi = false;
      if (!d || d.id !== e.pointerId) return;
      down = null;
      if (e.type !== 'pointerup' || wasMulti) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || e.timeStamp - d.t > 500) { last = null; return; }   // (500 ms: a phone's long press)
      const now = e.timeStamp, x = e.clientX, y = e.clientY;
      clearTimeout(single);
      if (last && now - last.t < 330 && Math.hypot(x - last.x, y - last.y) < 36) { last = null; focusAt(x, y); return; }
      last = { x, y, t: now };
      single = setTimeout(() => { last = null; this.onMapTap?.(x, y); }, 280);
    };
    addEventListener('pointerup', lift, true);
    addEventListener('pointercancel', lift, true);
  }

  // Errors show up as a short note on screen (most visitors use phones, where
  // there is no console), at most one every few seconds.
  reportError(where, e) {
    if (this.lost || this.renderer.getContext().isContextLost()) return;   // (the page is about to load again: lost.js)
    console.error(where, e);
    const now = performance.now();
    if (now - this.lastErr < 4000 || !this.ui) return;
    this.lastErr = now;
    const msg = String((e && (e.message || e.reason?.message || e.reason)) || e || 'unknown').slice(0, 140);
    this.ui.toast(`${where} problem: ${msg}`);
  }

  // ---------------------------------------------------------------- loop --
  startLoop() {
    const { renderer, scene, camera, controls, state, container } = this;
    const clock = new THREE.Clock();
    const _fwd = new THREE.Vector3(), _focus = new THREE.Vector3();
    let envTimer = 0, frames = 0;
    const loop = () => {
      const dt = Math.min(0.1, clock.getDelta());
      const now = performance.now();
      const fly = this.fly;
      if (fly && state.mode === 'orbit') this.stepFly(now);
      // never leave the stone sliced open while the cutaway is off
      if (this.section && this.section.enabled !== state.section && !this.fly?.free) {
        if (!state.section) { this.section.setEnabled(false); this.ui.syncSection(false); } else this.setSection(true);
      }
      let focus, radius;
      if (state.mode === 'walk') {
        this.walk.update(dt);
        focus = this.walk.feet; radius = 90;
        this.ui.setWhere(this.walk.inside ? this.structName(this.walk.inside) : '');
      } else if (state.mode === 'fly') {
        this.flyer.update(dt);
        const h = Math.max(2, this.flyer.height());
        camera.near = THREE.MathUtils.clamp(h * 0.004, this.flyer.style === 'block' ? 0.08 : 0.1, 2.5);
        camera.updateProjectionMatrix();
        const fwd = _fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
        focus = _focus.copy(camera.position).addScaledVector(fwd, Math.min(h * 2, 400));
        focus.y = this.terrain.standAt(focus.x, focus.z);
        radius = THREE.MathUtils.clamp(h * 1.6, 70, 900);
        this.ui.setWhere(`${Math.round(h)} m up`);
      } else {
        this.panByKeys(dt);
        this.touchMap?.update(dt);
        if (!this.fly) this.clampTarget();
        controls.update();
        const minY = this.terrain.standAt(camera.position.x, camera.position.z) + 1.2;
        if (camera.position.y < minY && !state.section) camera.position.y = minY;
        if (!state.section && !state.xray && !this.fly?.free) this.keepOutOfStone(camera.position);
        const dist = camera.position.distanceTo(controls.target);
        camera.near = THREE.MathUtils.clamp(dist * 0.0015, 0.08, 3);
        camera.updateProjectionMatrix();
        focus = controls.target; radius = Math.max(40, dist * 0.85);
      }
      // (what stands still is kept from the picture before: keepStill, in the site's main.js)
      const keep = this.keepStill?.() ?? null; this.keeping = !!keep;
      if (keep !== 'use' && this.shadowDue(focus, radius, dt)) { this.sky.fitShadow(focus, radius); this.sky.fitWide(focus, this.skyKey()); renderer.shadowMap.needsUpdate = true; }
      this.tour.tick(dt);
      this.onFrame(dt);
      this.applyViewOffset(this.STILL ? 1 : dt);
      this.updateLights(dt);
      envTimer += dt;
      if (envTimer > 0.25) { envTimer = 0; this.sky.updateEnvironment(); }
      this.skyvis?.update(focus, camera.position.y - this.terrain.standAt(focus.x, focus.z), this.skyKey(), { busy: (this.coarse && !!this.touchMap?.busy) || !!this.clock?.playing, now: !!this.STILL });
      this.draw(camera, { dt: this.STILL ? 0 : dt, keep, live: keep ? this.movers() : [] });
      if (state.labels) this.labels.update(container.clientWidth, container.clientHeight, dt);
      this.ui.updateCompass(camera);
      frames++;
      if (this.STILL && frames >= this.STILL) { renderer.setAnimationLoop(null); window.__stillDone = true; }
    };
    // under a full-screen layer (the Yearbook, the photograph viewer) the map shows only faintly
    // through the dark: draw it five times a second, not sixty (a phone's battery, and the layer's
    // own swipes stay smooth)
    let skip = 0, lastDraw = 0, lastInput = performance.now();
    const calmCap = !this.STILL && !this.params?.has('bench') && this.params?.get('calm') !== '0' && matchMedia('(pointer: coarse)').matches;
    if (calmCap) for (const ev of ['pointerdown', 'pointermove', 'touchmove', 'wheel', 'keydown']) window.addEventListener(ev, () => { lastInput = performance.now(); }, { capture: true, passive: true });
    renderer.setAnimationLoop(() => {
      if (this.lost) return;
      const b = document.body.classList;
      if (!this.STILL && (b.contains('yearbook-open') || b.contains('lb-open')) && (++skip % 12)) return;
      if (this.rest) return;   // (?bench=soak lets the device rest: nothing drawn)
      const t0 = performance.now();
      // A phone left alone draws thirty frames a second, not all it can: the owner's phone drew
      // 45 a second cool and a third of that once warm (guidebook 8.9, 8.12), and nobody misses
      // the frames between while only the traffic moves. Any touch, a flight of the camera, a
      // tour, the years playing, a walk or a ride: every frame again.
      if (calmCap) {
        const calm = state.mode === 'orbit' && !this.fly && !this.tour?.playing && !this.clock?.playing && !this.clock?.anim
          && !this.touchMap?.busy && t0 - lastInput > 1500;
        this.calm = calm;
        if (calm && t0 - lastDraw < 29) return;
      }
      lastDraw = t0;
      loop();
      this.loopMs = performance.now() - t0;   // (the page's own work in this frame, for fps.js)
    });
    this.step = loop;   // one frame on demand (used by automated tests)
  }

  // On phones, keep the subject in the part of the screen not covered by the
  // bottom sheet (place details or the tour card).
  applyViewOffset(dt = 1) {
    const { camera, container, state } = this;
    const k = state.mode === 'orbit' || this.tour?.active ? this.ui.bottomLift() : 0;
    this.offCur = this.offCur ?? 0;
    this.offCur += (k - this.offCur) * Math.min(1, dt * 7);
    if (Math.abs(this.offCur - k) < 0.5) this.offCur = k;
    const o = Math.round(this.offCur);
    if (o === (this.lastOffset ?? 0)) return;
    this.lastOffset = o;
    const w = container.clientWidth, h = container.clientHeight;
    if (o > 0) camera.setViewOffset(w, h, 0, o, w, h);
    else camera.clearViewOffset();
  }

  // interior lamps, torch and eye adaptation
  updateLights(dt) {
    const { pool, walk, torch, sky, state, camera, controls, renderer } = this;
    const inside = state.mode === 'walk' && walk.inside;
    const want = inside ? this.interiorDepth(inside) : 0;
    this.adapt = this.adapt ?? 0;
    this.adapt += (want - this.adapt) * Math.min(1, dt * 2.5);
    if (this.STILL) this.adapt = want;
    const adapt = this.adapt;
    sky.setInterior(adapt * 0.97);
    renderer.toneMappingExposure = 0.62 + adapt * 0.75;
    const ref = state.mode === 'walk' ? camera.position : controls.target;
    const lamps = this.lamps(inside);
    for (const c of lamps) c.d = Math.hypot(c.x - ref.x, c.y - ref.y, c.z - ref.z);
    lamps.sort((a, b) => a.d - b.d);
    pool.forEach((pl, i) => {
      const c = lamps[i];
      if (c && c.d < 80) {
        pl.position.set(c.x, c.y, c.z);
        pl.intensity = c.l.i * (inside ? 20 : 22);
        pl.distance = c.l.d * (inside ? 2.2 : 2.5);
      } else pl.intensity = 0;
    });
    const lit = this.interiorLit();
    const torchOn = state.mode === 'walk' && (state.torch || (inside && !lit));
    torch.intensity = torchOn ? (inside ? 60 : 20) : 0;
    // soft light around the visitor so no passage is pitch black
    this.fill.intensity = inside ? (lit ? 5 : 2.5) * adapt : 0;
  }
}
