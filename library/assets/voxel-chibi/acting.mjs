// voxel-chibi acting kit: pure helpers for reels/<slug>/perf/<shot>.mjs (no imports, runs in node for the bake and in the browser for the scene).
// A perf module exports   pose(f) -> rig3 pose + { pos:[x,y,z] world metres (ground point), y: jump height in metres,
//                                                   heading: world deg the character faces (or yaw: deg relative to the camera, 0 = facing it) }
//                         cam(f)  -> { pos, look, fov, roll }      f is shot-local.
// World: the voxel town (set.js). Sidewalk y = -0.8. heading 0 faces +z, 90 faces +x.
import { SHORE_SPOT, SHORE_MOODS } from './set-shore.js';
import { DOCK_SPOT, DOCK_MOODS } from './set-dock.js';
import { COUNCIL_SPOT, COUNCIL_MOODS } from './set-council.js';
import { STREET_SPOT, STREET_MOODS } from './set-bostonstreet.js'; // @reel nobody-went-home
import { CHURCH_SPOT, WAIT_SPOT, BOSTONROOMS_MOODS } from './set-bostonrooms.js'; // @reel nobody-went-home
import { TYRE_ROAD_SPOT, TYRE_HOME_SPOT, TYRE_MOODS } from './set-tyre.js'; // @reel crumbs-under-the-table
import { HOUSE_SPOT, LOFT_SPOT, ARENA_SPOT, POLYCARP_MOODS } from './set-polycarp.js'; // @reel he-fed-the-soldiers
import { BETH_STREET_SPOT, BETH_DOOR_SPOT, BETH_LOWER_SPOT, BETH_MOODS } from './set-bethlehem.js'; // @reel no-innkeeper
import { FIGROAD_SPOT, COURT_SPOT, FIGTREE_MOODS } from './set-figtree.js'; // @reel cursed-fig-tree
import { CAFE_SPOT, CAFE_MOODS } from './set-cafefront.js'; // @reel forty-minutes-late
import { PRAETORIUM_SPOT, PRAETORIUM_MOODS } from './set-praetorium.js'; // @reel name-under-stairs
import { CAESAREA_SPOT, CAESAREA_MOODS } from './set-caesarea.js'; // @reel name-under-stairs
import { NEEDLE_ROAD_SPOT, NEEDLEROAD_MOODS } from './set-needleroad.js'; // @reel gate-never-there
import { QUMRAN_CLIFF_SPOT, QUMRAN_CAVE_SPOT, QUMRAN_MOODS } from './set-qumran.js'; // @reel rock-tested-bible
import { SILOAMCUT_SPOT, SILOAMCUT_MOODS } from './set-siloamcut.js'; // @reel fell-in-the-dark
import { SILOAM_TUNNEL_SPOT, SILOAM_MOODS } from './set-siloam.js'; // @reel fell-in-the-dark
import { DHIBAN_SPOT, DHIBAN_MOODS } from './set-dhiban.js'; // @reel stone-broke-pieces
import { JERU_STUDY_SPOT, LOUVRE_HALL_SPOT, DHIBAN_ROOM_MOODS } from './set-dhiban-rooms.js'; // @reel stone-broke-pieces
import { HEZRECORD_SPOT, HEZRECORD_MOODS } from './set-hezrecord.js'; // @reel win-no-ending
import { HEZWALL_SPOT, HEZTEMPLE_SPOT, HEZCITY_MOODS } from './set-hezcity.js'; // @reel win-no-ending
import { HEZMUSEUM_SPOT, HEZFISH_SPOT, HEZMUSEUM_MOODS } from './set-hezmuseum.js'; // @reel win-no-ending
import { NILE_RIVER_SPOT, NILE_LANDING_SPOT, NILE_MOODS } from './set-nile.js'; // @reel rowed-wrong-way
import { AMIENS_GATE_SPOT, MARTIN_ROOM_SPOT, AMIENS_MOODS } from './set-amiens.js'; // @reel half-a-coat
import { DGBED_SPOT, DGOFFICE_SPOT, DGROAD_SPOT } from './set-devilgift.js'; // @reel devils-favorite-gift
import { SHEPHILL_SPOT, SHEPHILL_MOODS } from './set-shephill.js'; // @reel sky-sang
import { BETHDIG_SPOT, BETHDIG_MOODS } from './set-bethesda-dig.js'; // @reel pool-five-porches
import { BETHESDA_SPOT, BETHESDA_MOODS } from './set-bethesda.js'; // @reel pool-five-porches
import { UR_SPOT, UR_MOODS } from './set-urdig.js'; // @reel prize-third-place
import { HALL_SPOT, HALL_MOODS } from './set-babylon.js'; // @reel prize-third-place
import { MOUTH_SPOT, MOUTH_MOODS } from './set-siloam-mouth.js'; // @reel fell-in-the-dark
import { BEACH_SPOT, BEACH_MOODS } from './set-siloam-beach.js'; // @reel fell-in-the-dark
import { BABNIGHT_SPOT, BABNIGHT_MOODS } from './set-babylonnight.js'; // @reel prize-third-place
import { LHC_HOUSE_SPOT, LHC_HOUSE_MOODS } from './set-lhchouse.js'; // @reel letter-he-carried
import { LHC_ROAD_SPOT, LHC_ROAD_MOODS } from './set-lhcroad.js'; // @reel letter-he-carried
import { LHC_ROOM_SPOT, LHC_ROOM_MOODS } from './set-lhcroom.js'; // @reel letter-he-carried
import { LHC_DINER_SPOT, LHC_DINER_MOODS } from './set-lhcdiner.js'; // @reel letter-he-carried
import { GNKITCHEN_SPOT, GNSTAIRS_SPOT, GNSTUDIO_SPOT, GN_MOODS } from './set-goodnews.js'; // @reel answer-that-ended-it
import { PORCH_SPOT } from './set-letterslot.js'; // @reel gate-never-there
import { BHALL_SPOT, BSTAGE_SPOT, BHALL_MOODS } from './set-bostonhall.js'; // @reel nobody-went-home
export const D2R = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-9)); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const GROUND = -0.8;
/** Checked standing spots (x, y, z). Add a spot only after looking at a keyframe there. */
export const SPOTS = { patio: [23.0, GROUND, -5.9] };
/** Fjällbacka set (perf `SET = 'fjallbacka'`, set-fjallbacka.js): checked spots as stage transforms. at = world ground point (metres, surface y
 *  measured by raycast), yaw = deg the stage is turned, k = world metres per chibi metre. Perf positions stay stage-local around HERE; camera
 *  az 0 (shotCam/orbit) looks at the spot's landmark, `ok` = checked camera az range. Pick one per shot: `SPOT = 'quay'` or spot(f). */
export const SPOTS_FJ = {
  quay:   { at: [-119.5, 2.2, -110], yaw: 70, k: 1.7, ok: [-50, 50], sea: -2.094 },   // harbour quay edge ~1 m behind HERE, moored boats and the islands at az 0 (golden backlight); a boat is visible from the quay at local z <= -2.6 with angle 'high'; sea = stage-local y of the water
  cafe:   { at: [-89.8, 2.39, 17], yaw: 90, k: 1.7, ok: [-45, 45] },                  // sidewalk in front of KAFFESTUGA (harbour road), door and terrace at az 0
  church: { at: [59.6, 2.2, -96], yaw: -90, k: 1.7, ok: [-30, 30], cap: [4, 6] },     // stone church west door (double, 3.4 m) 5 m behind HERE; a path uplight box sits ~0.5 in front of HERE on the door axis: stand actors at z >= 0.8 so it falls behind them; cap = [radius m, max intensity] for world lamps near the spot
  bath:   { at: [-110, 16, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'bath', cap: [40, 0] },   // interior set: upstairs bathroom (cutaway: no wall on the camera side), window on the harbour; built by the adapter, props from props.js (BATH)
  barracks: { at: [-110, 30, -100], yaw: 70, k: 1.7, ok: [-16, 16], room: 'barracks', cap: [40, 0] },   // interior set: prison barracks (BARRACKS), far door at az 0; closed box open only toward the lens (checked: eye angle, sizes up to wide, camera z < 8; no town in view); past |az| 16 a full or wide camera sits among the bunks (posts cross the faces; checked at 25); moods night (weak bulb) or candle
  camp:     { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 30], room: 'camp' },                     // exterior set: camp yard at night (CAMP), hut door + painted 28 at az 0; floats 150 m up inside a fog ring: no harbour, boats or town (checked at eye angle up to vista, night and day); vista (dist 15) looks through the wire
  asperenPrison: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 30], room: 'asperenPrison' },   // exterior set: Asperen palace-prison wall on a snowy winter night (PRISON), stepped gables, barred windows, knotted rag rope at az 0; fog ring, no town (checked: low wide, full and vista at az -30..30, winterNight and winterDawn)
  asperenPond:   { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 30], room: 'asperenPond' },     // exterior set: frozen pond (POND), near bank with reeds at HERE, ice to z -14, far bank + bare woods; Asperen roofs far off in fog behind the woods (x 5..14, z -29); place K.ice / K.smoke from POND (checked: wide, high and vista at az -30..30, both winter moods)
  // jungle sets (Ecuador 1956-58, 2026-12-02): float in a warm haze ring like the winter sets (no Fjällbacka town at any az); moods jungleDay / jungleGolden / jungleDusk (+ night)
  jungleRiver: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'jungleRiver' },   // exterior set: brown-green river (RIVER), pale sandbar island at HERE, far-bank jungle wall at az 0 (z -12.5..-24), side banks |x| > 14; wading = y < 0 at RIVER.wade (opaque water cuts the card); top/high vista reads as the river from the plane
  village:     { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'village' },       // exterior set: Waorani clearing (VILLAGE), packed earth, three palm-thatch longhouses behind the actors at az 0, jungle ring open toward the lens; place K.fire at VILLAGE.fire
  mission:     { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-20, 20], room: 'mission' },       // interior set: mission-house room (MISSION), plank walls, jungle window, table for K.radio at az 0; cutaway open toward the lens (eye or low; high is above the ceiling)
  // Bristol orphanage sets (George Müller, 1800s, 2026-12-03): moods bristolDawn / bristolMorning / golden
  orphanageHall: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-28, 28], room: 'orphanageHall' }, // interior cutaway dining hall (HALL): two long wooden tables, benches, bare cupboard on left wall, heavy oak door + tall dawn windows on back wall
  bristolGate:   { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'bristolGate' },
  // modern bedroom (romans7-dont-want, 2026-12-05): moods night / day / dawn
  // mountain summit (judge-not, 2026-12-06): a built rock cap on the real mountain top, the real town / harbour / sea far below (no fog ring); moods dawn / golden
  summit:        { at: [345.4, 155.3, -369.5], yaw: 166, k: 1.7, ok: [-55, 15], room: 'plateau', cap: [60, 0] },   // voxel granite plateau (PLATEAU) ending in a cliff lip 1 m behind HERE (z -1.0, straight for x -0.9..2.2), side lips step back toward the lens; town and harbour lie below at az about -46 (angle 'high'); eye / low cameras see the lip against sky and far sea
  bedroom:       { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-25, 25], room: 'bedroom' },        // interior cutaway modern bedroom (BEDROOM): desk + drawer slot left, window centre (city pane), bed right; open toward the lens (eye or low)   // exterior cobbled Bristol street & brick orphanage facade/doorway/iron gate (BRISTOL) inside a morning mist ring
  // Bible Part-2 sets (cliffside-beside-you, 2026-12-08): float in a fog / dark ring like the jungle sets (no town at any az); built for the slow orbit (az -40..60 checked at eye h 1.3, dist 2.8)
  furnace:   { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-45, 65], room: 'furnace' },     // brick kiln chamber (FURNACE): glowing coal-brick floor, brick wall ring behind, flames = K.flames (keep its wedge open toward the lens); mood furnaceGlow
  ashHeap:   { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-45, 65], room: 'ashHeap' },     // Job's ash heap (ASHHEAP): grey ash mound at HERE (sit on it: y ASHHEAP.sitY), potsherds, ruined mud-brick wall, storm-cloud ring; beam = K.beam; mood stormBeam
  golgotha:  { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-45, 65], room: 'golgotha' },    // dark rocky hill (GOLGOTHA) rising behind, cross = K.cross at GOLGOTHA.cross, pale mist behind it; mood stormNight (rain)
  stoneCell: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-45, 60], room: 'stoneCell' },   // stone cell cutaway (CELL): back wall close behind the bench, barred high window, chains, straw; stocks = K.stocks at CELL.stocks; mood cellDawnLight
  // Gospel sets (2026-12-12, set-jerusalem.js): float in a haze / closed ring like the Bible Part-2 sets (no town at any az)
  jerusalemMarket: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'jerusalemMarket' },   // exterior: limestone market lane (MARKET) running away from the lens to a stone arch + the Temple far off at az 0; stalls both sides, hero fruit stall just behind-left of HERE; moods jerusalemDay / jerusalemGolden / jerusalemNight
  upperRoom:       { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'upperRoom' },         // interior cutaway (UPPER): long low table across the frame, bench + 13 seats behind it facing the lens, arched windows on the back wall, stair door right, basin front-left; moods upperRoomNight / upperRoomDay
  // modern-life sets (2026-12-12): set-school.js / set-living.js / set-park.js own their constants and moods (SCHOOL_HALL, CLASSROOM, LIVING, PARK, *_MOODS)
  schoolHall: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-20, 20], room: 'schoolHall' },   // school corridor with lockers (set-school.js SCHOOL_HALL); corridor is 3 m wide: keep the camera x within +-1.3 (az +-20 at dist 3.4)
  classroom:  { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'classroom' },    // classroom cutaway (set-school.js CLASSROOM)
  livingRoom: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'livingRoom' },   // modern living room with a couch (set-living.js LIVING)
  parkNight:  { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'parkNight' },    // park bench by a city street at night (set-park.js PARK)
  // farm field (eyes-on-the-post, 2026-12-13, set-farm.js): two plowed fields either side of a fence at HERE, the tall far post at az 0; moods farmDay / farmGolden / farmHarvest
  farmField:  { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'farmField' },    // exterior: plowman's straight rows x < 0, neighbour's wiggly rows x > 0, gate behind HERE, far post (FARM.farPost) at the end of the hero furrow
  galileeShore: SHORE_SPOT,   // Sea of Galilee beach at dawn (2026-12-15, set-shore.js SHORE)
  woodDock: DOCK_SPOT,   // London river dock 1529 (2026-12-15, set-dock.js DOCK)
  councilHall: COUNCIL_SPOT,   // the high priest's hall at night (2026-12-15, set-council.js COUNCIL, councilMood)
  bostonStreet: STREET_SPOT, // @reel nobody-went-home
  bostonChurch: CHURCH_SPOT, // @reel nobody-went-home
  waitRoom: WAIT_SPOT, // @reel nobody-went-home
  planeCabin: { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'planeCabin' },   // passenger cabin, aisle to the cockpit door at az 0 (set-plane.js PLANE_CABIN); past az +-15 keep the near row-0 aisle seat empty
  printShop:  { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'printShop' },    // 1520s print shop cutaway (set-printshop.js PRINT, PRESS_MOODS): press centre-left, printer at HERE, window + type case behind right
  tyreRoad: TYRE_ROAD_SPOT,   // dusty coast road to Tyre (2026-12-17, set-tyre.js TYRE_ROAD): moods tyreDay / tyreGolden // @reel crumbs-under-the-table
  tyreHome: TYRE_HOME_SPOT,   // the sick girl's one-room house (2026-12-17, set-tyre.js TYRE_HOME): moods homeNight / homeDawn // @reel crumbs-under-the-table
  polycarpHouse: HOUSE_SPOT,   // Polycarp's farmhouse, ground floor at night (2026-12-17, set-polycarp.js HOUSE, polyMood) // @reel he-fed-the-soldiers
  polycarpLoft: LOFT_SPOT,   // its upstairs room, window over the torch-lit road (set-polycarp.js LOFT) // @reel he-fed-the-soldiers
  polycarpArena: ARENA_SPOT,   // huge empty Roman arena, gate at az 0 (set-polycarp.js ARENA) // @reel he-fed-the-soldiers
  bethStreet: BETH_STREET_SPOT,   // Bethlehem night lane (2026-12-17, set-bethlehem.js BETH_STREET): mood bethNight // @reel no-innkeeper
  bethDoor: BETH_DOOR_SPOT,   // house front + door + the full room (set-bethlehem.js BETH_DOOR): moods bethNight / bethInside, key door // @reel no-innkeeper
  bethLower: BETH_LOWER_SPOT,   // lower room with the trough (set-bethlehem.js BETH_LOWER): moods lowerNight / lowerGlow // @reel no-innkeeper
  praetorium: PRAETORIUM_SPOT,   // Pilate's hall, daylight (set-praetorium.js) // @reel name-under-stairs
  dgBedroom: DGBED_SPOT, // @reel devils-favorite-gift
  dgOffice: DGOFFICE_SPOT, // @reel devils-favorite-gift
  dgRoad: DGROAD_SPOT, // @reel devils-favorite-gift
  caesarea: CAESAREA_SPOT,   // seaside theatre and stair (set-caesarea.js) // @reel name-under-stairs
  bostonHall: BHALL_SPOT,   // Boston hall 1863, door end (set-bostonhall.js HALL, hallMood) // @reel nobody-went-home
  bostonStage: BSTAGE_SPOT,   // its podium end (STAGE) // @reel nobody-went-home
  needleRoad: NEEDLE_ROAD_SPOT, // @reel gate-never-there
  figRoad: FIGROAD_SPOT,   // roadside with the fig tree's place, Temple on the ridge (2026-12-17, set-figtree.js FIGROAD, figCam): moods figDay / figMorning // @reel cursed-fig-tree
  templeCourt: COURT_SPOT,   // outer court of the Temple (2026-12-17, set-figtree.js COURT): mood courtDay // @reel cursed-fig-tree
  hezRecord: HEZRECORD_SPOT, // @reel win-no-ending
  hezWall: HEZWALL_SPOT, // @reel win-no-ending
  hezTemple: HEZTEMPLE_SPOT, // @reel win-no-ending
  hezMuseum: HEZMUSEUM_SPOT, // @reel win-no-ending
  hezFish: HEZFISH_SPOT, // @reel win-no-ending
  babylonNight: BABNIGHT_SPOT, // @reel prize-third-place
  nileRiver: NILE_RIVER_SPOT, // @reel rowed-wrong-way
  nileLanding: NILE_LANDING_SPOT, // @reel rowed-wrong-way
  cafeNight: CAFE_SPOT,   // cafe terrace at night in the rain, street corner at left (2026-12-17, set-cafefront.js CAFE, cafeMood, cafeMix) // @reel forty-minutes-late
  shepHill: SHEPHILL_SPOT,   // shepherds' hill over Bethlehem at night (set-shephill.js SHEPHILL, shepMood / shepMix) // @reel sky-sang
  qumranCliff: QUMRAN_CLIFF_SPOT,   // desert cliff full of cave holes, day / dusk / night (2026-12-19, set-qumran.js CLIFF, CAM, cliffMood) // @reel rock-tested-bible
  qumranCave: QUMRAN_CAVE_SPOT,   // dark cave with rows of clay jars, one beam (set-qumran.js CAVE, CAM, caveMood) // @reel rock-tested-bible
  siloamCut: SILOAMCUT_SPOT,   // the hill sliced open with the two digging teams (set-siloamcut.js SILOAMCUT, cutMood) // @reel fell-in-the-dark
  siloamTunnel: SILOAM_TUNNEL_SPOT,   // the water tunnel under Jerusalem, letters on the wall (set-siloam.js SILOAM, tunnelMood) // @reel fell-in-the-dark
  dhibanHill: DHIBAN_SPOT, // @reel stone-broke-pieces
  jeruStudy: JERU_STUDY_SPOT, louvreHall: LOUVRE_HALL_SPOT, // @reel stone-broke-pieces
  amiensGate: AMIENS_GATE_SPOT,   // snowy Roman city gate at dusk (2026-12-19, set-amiens.js AMIENS_GATE, amiensMood) // @reel half-a-coat
  martinRoom: MARTIN_ROOM_SPOT,   // night room with a straw bed, opens into a gold haze (set-amiens.js MARTIN_ROOM) // @reel half-a-coat
  bethesdaPool: BETHESDA_SPOT, // @reel pool-five-porches
  bethesdaDig: BETHDIG_SPOT, // @reel pool-five-porches
  urDig: UR_SPOT, // @reel prize-third-place
  babylonHall: HALL_SPOT, // @reel prize-third-place
  siloamMouth: MOUTH_SPOT, sandBeach: BEACH_SPOT, // @reel fell-in-the-dark
  gnKitchen: GNKITCHEN_SPOT, gnStairs: GNSTAIRS_SPOT, gnStudio: GNSTUDIO_SPOT, // @reel answer-that-ended-it
  lhcHouse: LHC_HOUSE_SPOT, // @reel letter-he-carried
  lhcRoad: LHC_ROAD_SPOT, // @reel letter-he-carried
  lhcRoom: LHC_ROOM_SPOT, // @reel letter-he-carried
  lhcDiner: LHC_DINER_SPOT, // @reel letter-he-carried
  slotPorch: PORCH_SPOT,   // sunny front porch with the letter slot (set-letterslot.js PORCH) // @reel gate-never-there
};
// summit at dusk (cliffside-beside-you, 2026-12-08): the `summit` stage with the restyled plateau (ROOMS.plateauDusk: same walkable surfaces, plus the west seat outcrop x -1.3..-0.9, z -1.06..-0.62, top at GROUND)
SPOTS_FJ.summitDusk = { ...SPOTS_FJ.summit, room: 'plateauDusk' };
/** summitDusk east seat ledge (ROOMS.plateauDusk): the plateau's straight east lip x = 5 (PLATEAU.x[1]), top at GROUND, legs over a sheer 14 m drop (the side terrace is cut back to z >= 4.6 there).
 *  guy / jesus = seat ground points 8 cm past the lip, 0.45 m apart along it (guy screen-left from the east); seatY = pose y of a seated chibi on it (as _cliff.mjs SEAT_Y); at = orbit centre;
 *  viewAz = camera az range (orbit about `at`, dist ~3.15, h 1.3) where the seat line stays within 25 deg of square to the lens. The town lies the other way (az about -46), so from the east side
 *  the backdrop is the summit rock, dusk sky and sea, not the town lights. */
export const DUSK_SEATS = { guy: [5.08, GROUND, 3.2], jesus: [5.08, GROUND, 2.75], seatY: -0.15, top: GROUND, lip: 5.0, at: [5.08, GROUND, 2.975], viewAz: [65, 115] };
/** summitDusk dusk city (ROOMS.plateauDusk), the lit town the DUSK_SEATS pair looks out at: real-town houses (buildings/houses.js), jetties and boats on the real low land / shore east of the summit, ~230-470 m (stage) out from
 *  DUSK_SEATS.at at bearings -75..75 deg from +x (bearing b = direction (cos b, 0, -sin b)), ground ~88 m below the seat (stage y ~ -89). center = its middle; azFromSeats = that
 *  bearing range; camAz = orbit() az ranges about DUSK_SEATS.at for back-quarter views (30-70 deg off directly behind = az -90) that keep the city behind the pair. */
export const DUSK_CITY = { center: [5.08 + 218.5, GROUND - 88, 2.975 + 260.5], azFromSeats: [-85, -15], camAz: [[-160, -120]] };   // rev 4: real-town houses / docks / boats, bearings -85..-15 only (the s11 arc)
/** Barracks set (SPOTS_FJ.barracks), stage-local chibi metres, heights above ground. Room x -2.3..2.3, far wall z -4.4 (door gap x -0.34..0.34, 1.3 high, dark vestibule
 *  behind it: a guard stands at `guard`), ceiling 2.15, walls run on to z 8. Aisle |x| < 1.0; 7 three-tier bunks per side (z -4.25..1.65, none nearer the lens), deck tops at
 *  `tiers` (+ `mat` straw), posts 1.5: a standing chibi's head is level with the 2nd tier. Camera eye or low only. bunkTop(side -1|1, i 0..6, tier 0..2) = mattress-top centre. */
export const BARRACKS = { x: 2.3, back: -4.4, front: 8, h: 2.15, aisle: 1.0, tiers: [0.2, 0.68, 1.16], mat: 0.09, post: 1.5, bunk: { z0: -4.25, pitch: 0.86, w: 0.74, n: 7 }, door: [-0.34, 0.34, 1.3], window: [0.5, 1.0, 1.55, 1.9],
  guard: [0, GROUND, -4.85], bulb: [0, GROUND + 1.8, -1.2], sign: [-0.72, GROUND + 1.48, -4.39] };
export const bunkTop = (side, i, tier) => [side * (BARRACKS.aisle + BARRACKS.x - 0.02) / 2, GROUND + BARRACKS.tiers[tier] + BARRACKS.mat, BARRACKS.bunk.z0 + i * BARRACKS.bunk.pitch + BARRACKS.bunk.w / 2];
/** Camp yard set (SPOTS_FJ.camp), stage-local chibi metres. Hut front wall z -2.0 from x -7 to 1.7 (1.45 high + stepped roof), door x -0.32..0.32, painted number at `num`
 *  (numText), door lamp at `lamp`. Fence: along x at z = fenceZ (camera beyond it looks through the wire) and along z at x = fenceX. Actors stand at z -1.0..4; fog sheet at z -1.55. */
export const CAMP = { hut: { x0: -7, x1: 1.7, z: -2.0, back: -5.5, h: 1.45 }, doorGap: [-0.32, 0.32, 1.2], door: [0, GROUND, -2.0], num: [0.72, GROUND + 0.92, -1.994], numSize: [0.56, 0.42], numText: '28', lamp: [0, GROUND + 1.42, -1.84], fenceZ: 5.2, fenceX: 2.4 };
/** Asperen prison set (SPOTS_FJ.asperenPrison), stage-local chibi metres, heights above ground. Facade face at z = wallZ (-2.2) from x -8.6 to 6.2: two stepped gables
 *  (x -8.6..-2.6 and -2.6..3.4, eaves 3.6, apex 6.0) and a square tower (x 3.4..6.2, 5.0 + stepped spire); a low snow-capped wall runs on to x -16. Barred windows at 0.9..1.3
 *  and 2.2..2.6; the rope window (bars gone) at ropeWin [x0, x1, y0, y1]. The knotted rag rope hangs from its sill (rope.top) to a coil at rope.foot.
 *  Snow everywhere, ground y -0.8. Actors stand at z -1.75..4 (low mist sheet at z -1.95, behind them). land = where a climber drops; walk = escape line toward the lens. */
export const PRISON = { wallZ: -2.2, eave: 3.6, apex: 6.0, gables: [[-8.6, -2.6], [-2.6, 3.4]], tower: [3.4, 6.2, 5.0], ropeWin: [0.66, 1.34, 3.0, 3.5],
  rope: { x: 1.0, top: GROUND + 3.0, z: -2.1, foot: [1.0, GROUND, -1.85] }, land: [1.15, GROUND, -1.6], walk: [[1.15, -1.6], [0.6, 0.6], [-1.6, 4.0]] };
/** Asperen pond set (SPOTS_FJ.asperenPond), stage-local chibi metres. Ice = ellipse centre (cx, cz) radii (rx, rz): near ice edge z 0 at x 0 (HERE stands on the near bank),
 *  far edge z -14, |x| < 10; ice surface y = iceY (banks at GROUND, a bevelled snow lip). Reeds along both shores leave x -1.8..2.4 open on the near bank (the walk line).
 *  walk = crossing line near bank -> hole -> far bank; hole = where the ice gives (K.ice pos). Woods z -15.5..-24; Asperen roofs at town (x 5..14, z -29), smoke base at smoke.
 *  pondEdge(x, side) = z of the ice edge at x (side 1 near, -1 far). */
export const POND = { cx: 0, cz: -7, rx: 10, rz: 7, iceY: GROUND - 0.06, near: 0, far: -14, hole: [0.4, GROUND - 0.06, -6.4], walk: [[0.2, 1.4], [0.2, -0.3], [0.4, -6.4], [0.3, -14.6]],
  woods: [-15.5, -24], town: [9.5, GROUND, -29.5], smoke: [10.2, GROUND + 2.6, -29.6] };
/** Summit plateau set (SPOTS_FJ.summit), stage-local chibi metres. Flat rock top at GROUND, x -5..5, from the cliff lip back to z `back`. The lip is a promontory:
 *  straight at z = edge (-1.0) for x in `tip`, stepping back toward the lens on both sides (`steps` = [[x0, lipZ], ...], lipAt(x)); beyond it a sheer face `drop` m deep.
 *  walk = checked lines (back: a backward walk to the heel on the lip; run: a dart in beside her). az = checked camera range ('high' sees the drop and the town
 *  at az about -46; eye / low see the lip line against sky). Keep actors at z >= edge + 0.1; boulders = [x, z, size]. No lamps, no fog ring. */
export const PLATEAU = { x: [-5, 5], edge: -1.0, tip: [-0.9, 2.2], back: 7, drop: 14, az: [-55, 15],
  steps: [[-5, 2.4], [-2.6, 1.2], [-1.6, 0.2], [-0.9, -1.0], [2.2, -0.5], [3.2, 0.3], [4.2, 1.3]],
  lipAt(x) { let z = this.steps[0][1]; for (const [x0, lz] of this.steps) if (x >= x0) z = lz; return z; },
  walk: { back: [[-0.15, 0.25], [-0.15, -0.86]], run: [[1.3, -0.25], [0.6, -0.5], [0.48, -0.62]] },
  boulders: [[1.55, -0.72, 0.3], [0.45, -0.87, 0.22], [2.9, 0.2, 0.42], [3.7, 2.2, 0.6], [-3.4, 3.6, 0.5], [-1.2, 5.4, 0.4], [1.6, 4.9, 0.34]],   // the first two sit on the lip behind the marks
  tufts: [[-0.72, -0.86], [0.95, -0.92], [1.95, -0.86], [2.05, -0.3], [-0.7, -0.2], [-0.65, 0.75], [0.2, 0.95], [0.9, 0.45], [1.6, 0.6], [-0.2, 1.7], [1.1, 1.6]] };   // heather / grass tufts near the lip, clear of walk.back and walk.run
/** Jungle river set (SPOTS_FJ.jungleRiver), stage-local chibi metres. Sandbar island = noisy ellipse centre (cx, cz) radii (rx, rz): dry sand top at GROUND, x -7..8, z -3.2..4.6,
 *  a wet rim just above the water. Water surface y = waterY everywhere else (opaque, flows along +x). Far bank (mud lip + jungle wall) from z farBank to -24, side banks |x| > sideX,
 *  near jungle only beyond z 18 and outside the lens wedge (|az| < 50 from HERE stays open). Actors stand at z -2.6..4; props: plane parked at plane (nose to +x, yaw 90 deg = Math.PI / 2),
 *  spears at spears, five hats at hats. Wading: put the actor at wade (x, waterY, z) with pose y = -depth (0.25 knee, 0.4 waist, 0.55 chest); the water plane cuts the card. */
export const RIVER = { cx: 0.5, cz: 0.7, rx: 7.5, rz: 3.9, waterY: GROUND - 0.06, farBank: -12.5, sideX: 14, wade: [2.6, GROUND - 0.06, -4.2], plane: [-2.3, GROUND, -1.5], spears: [[1.5, -1.8], [2.0, -2.1], [1.0, -2.3], [2.7, -1.6], [0.5, -1.9]], hats: [1.2, GROUND, 0.9] };
/** Village set (SPOTS_FJ.village), stage-local chibi metres. Packed-earth clearing radius 9.5 round HERE (grass beyond), jungle ring r 11..26 left open toward the lens (|az| < 52).
 *  Longhouses (A-frame palm thatch to the ground, low doorway in the front gable): houses [[cx, cz, length, width, height, yaw deg], ...]; the nearest front gable sits at z -4.6.
 *  Actors stand at z -3..4; fire = cooking-fire spot (K.fire), log = a sitting log beside it; edge = where the jungle path enters (x -6.5, z -7). */
export const VILLAGE = { r: 9.5, houses: [[-3.6, -7.2, 5.2, 2.6, 2.3, 8], [3.9, -7.8, 4.6, 2.4, 2.1, -12], [0.3, -12.6, 5.6, 2.8, 2.5, 2]], fire: [1.5, GROUND, -2.2], log: [2.5, GROUND, -1.7], edge: [-6.5, GROUND, -7] };
/** Mission-house room (SPOTS_FJ.mission), stage-local chibi metres. Room x -2.4..2.4, back wall z -1.8 (window x 0.25..1.45, y 0.8..1.7 on a painted jungle pane, shutters open),
 *  ceiling 2.3, door gap in the right wall z -0.8..0.0 (1.6 high); side walls, floor and ceiling run on to z 8. Table against the back wall at table (top tableH above ground);
 *  radio = where K.radio stands on it; lamp = hanging kerosene lamp. Camera eye or low. Actors at z -0.9..2. */
export const MISSION = { x: 2.4, back: -1.8, front: 8, h: 2.3, win: [0.25, 1.45, 0.8, 1.7], door: [-0.8, 0.0, 1.6], table: [-1.05, GROUND, -1.45], tableH: 0.46, radio: [-1.15, GROUND + 0.46, -1.5], lamp: [0.1, GROUND + 1.95, -0.6] };
/** Modern bedroom (SPOTS_FJ.bedroom, 2026-12-05), stage-local chibi metres, heights above ground. Room x -2.4..2.4, back wall z -1.8, ceiling 2.3, walls run on to z 8.
 *  Window x -0.55..0.55, y 0.75..1.65 (painted city pane: night lights, day sky, dawn glow). Desk against the back wall x -2.3..-1.1 (top deskH), drawer slot at `drawer`
 *  (front-centre of the closed drawer; a reel prop slides out along +z), lamp = desk lamp bulb, notes = wall spot above the desk for K.stickies. Bed along the back wall
 *  x 0.75..2.35, z -1.8..-0.9, mattress top bedH: sit = an actor at `sit` (on the mattress, behind its front edge, which hides the shins) with pose sit: 1 and y: sitY (lifts the hips onto the mattress). kneel = the spot before the window. phone = desk-top spot by the drawer. */
export const BEDROOM = { x: 2.4, back: -1.8, front: 8, h: 2.3, win: [-0.55, 0.55, 0.75, 1.65], desk: [-2.3, -1.1, -1.8, -1.28], deskH: 0.42,
  drawer: [-1.7, GROUND + 0.3, -1.26], drawerW: 0.46, drawerH: 0.1, lamp: [-2.05, GROUND + 0.66, -1.62], notes: [-1.7, GROUND + 1.05, -1.79], phone: [-1.35, GROUND + 0.42, -1.5],
  bed: [0.75, 2.35, -1.8, -0.9], bedH: 0.2, sit: [1.45, GROUND, -1.04], sitY: 0.12, kneel: [0, GROUND, -1.25], clock: [1.55, GROUND + 1.55, -1.79] };
/** Bristol orphanage dining hall (SPOTS_FJ.orphanageHall), stage-local chibi metres. Room x -3.6..3.6, back z -5.5, front 9, ceiling 2.8.
 *  Two long tables along z -3.4..2.2 at x = -1.65 and +1.65 (width 0.82, top tableH 0.44); benches at ±1.05 and ±2.25. Clear centre aisle |x| < 0.8.
 *  Bare open cupboard against left wall at x -3.55, z -3.6..-1.8. Heavy double door at back centre x -0.58..0.58, tall windows either side. */
export const HALL = { x: 3.6, back: -5.5, front: 9.0, h: 2.8, tableX: [-1.65, 1.65], tableW: 0.82, tableZ: [-3.4, 2.2], tableH: 0.44,
  head: [0, GROUND, -3.95], door: [0, GROUND, -5.2], cupboard: [-2.75, GROUND, -2.7], aisleZ: [-3.5, 2.5] };
/** Bristol orphanage exterior & cobbled street (SPOTS_FJ.bristolGate), stage-local chibi metres. Brick facade at z -2.6, heavy wooden door at x 0,
 *  stone steps z -2.6..-2.0, wrought-iron fence & gate pillars along z 0.2 (open gate x -1.15..1.15), cobbled street z 0.2..9.0. */
export const BRISTOL = { wallZ: -2.6, gateZ: 0.2, door: [0, GROUND, -2.1], gate: [0, GROUND, 0.3], cart: [1.55, GROUND, 1.65],
  bakerSpot: [-0.2, GROUND, -1.85], sign: [-2.15, GROUND + 1.15, 0.28] };
export const pondEdge = (x, side = 1) => POND.cz + side * POND.rz * Math.sqrt(Math.max(0, 1 - (x / POND.rx) ** 2));
/** Bathroom set (SPOTS_FJ.bath), stage-local chibi metres. Room x -1.9..1.9, back wall z -1.4 (window x 0.15..1.25, y 0.75..1.65 above ground),
 *  door gap in the right wall z -0.1..0.7, ceiling 2.6 above ground; side walls, floor and ceiling run on to z 7.5 so full and wide shots stay inside.
 *  Camera angles: eye or low ('high' and 'top' are above the ceiling). Place props with these (kit: K.toilet, K.stickies, K.sign, K.box). */
export const BATH = { toilet: [0.62, GROUND, -1.15], bin: [1.05, GROUND, -1.18], sink: [-1.0, GROUND, -1.2], mirror: [-1.0, GROUND + 1.02, -1.37], sign: [-1.0, GROUND + 1.5, -1.36], door: [1.9, GROUND, 0.3] };
/** Bible Part-2 sets (2026-12-08, cliffside-beside-you), stage-local chibi metres, heights above ground. All four are ringed sets around HERE, made for an orbit camera
 *  (eye h 1.3, dist 2.8, lookH 0.35: the top of frame is near the horizon, so the ground and the far ring are the backdrop). wedge = az range (deg from +z) kept clear of flames.
 *  FURNACE: wall ring radius r (open toward the lens over `open`), flames K.flames({ pos: HERE, r0, r1, wedge }); ASHHEAP: ash mound radius r, top `top` (sit: 1, y: sitY at HERE);
 *  GOLGOTHA: cross foot `cross` (upright h, crossbeam at beamY above the foot: jesuscross y = onY, arms level), hill rising from z `hillZ`; CELL: back wall z `back`, bench (stone ledge) top
 *  benchH from z bench[0]..bench[1], stocks plank at z `stocks`, window [x0, x1, y0, y1] on the back wall. */
export const FURNACE = { r: 5.2, h: 3.2, open: [-75, 95], wedge: [-55, 75], r0: 1.3, r1: 4.6 };
// s08 fix 2026-12-08: the seat stone lies BEHIND the sitter's back (sitter heads +x, seen from +z): hips on its +x end (top = sitY + hip height 0.07), feet on the ash drift `foot` just past that end.
// sky = [z, y0, y1] of one cloud plane skyW wide centred on x skyX (camera must face -z); cloudBase = underside height, gap = [x, y] of the lit hole.
export const ASHHEAP = { r: 1.9, top: 0.11, sitY: 0.195, sit: [0, GROUND, 0.12], block: [-0.40, 0.06, -0.22, 0.19, 0.265], foot: [0.3, 0.12], sky: [-6.0, 0.2, 3.2], skyX: -1, skyW: 10, cloudBase: 1.2, gap: [-0.1, 1.78], wall: [-2.6, 1.4, -3.4], pot: [0.95, GROUND, -0.55] };
export const GOLGOTHA = { cross: [0.05, GROUND, -0.9], h: 1.95, beamY: 1.07, beamW: 0.7, onY: 0.55, hillZ: -1.6, mound: 0.06 };
export const CELL = { door: [-0.25, 0.35, 1.35], jesus: [0.05, GROUND, -1.3], x: 2.6, back: -0.95, front: 8, h: 2.5, bench: [-0.62, -0.18], benchH: 0.17, stocks: 0.2, win: [-1.25, -0.55, 1.45, 1.85] };
/** Jerusalem market lane (SPOTS_FJ.jerusalemMarket, 2026-12-12), stage-local chibi metres. Lane x street[0]..street[1] between flat-roofed limestone houses (z houseZ),
 *  clear centre |x| < 1.2. Stalls [edgeX, z, side, kind]: table 0.55 deep from edgeX toward the wall on `side` (top 0.42), awning above (1.4..1.6); kinds fruit / pots / cloth / spice / bread.
 *  Hero stall = stalls[0] (fruit, behind-left of HERE): seller stands at `seller` (behind the table: it hides the legs), buyer at `buyer`. The lane ends in a striped stone gate at archZ;
 *  14 steps climb behind it to terraced houses, and the Temple stands on the hill at templeZ (az 0; keep the top of frame clear to see it). cart, sacks, olive (raised planter top 0.3: sit on its rim at `ledge`),
 *  washing line across the lane at washZ (y 2.55), striped shade sails overhead at the sides, lanterns and lit windows at night (mood jerusalemNight). Orbit az -35..35 verified at dist 3..4.2. */
export const MARKET = { street: [-2.6, 2.6], houseZ: [-12.4, 6.5], archZ: -12.6, templeZ: -41,
  stalls: [[-1.3, -1.0, -1, 'fruit'], [1.3, -2.6, 1, 'pots'], [-1.3, -4.6, -1, 'cloth'], [1.3, -6.5, 1, 'spice'], [-1.3, -8.4, -1, 'bread'], [1.3, -9.9, 1, 'fruit']],
  seller: [-2.15, GROUND, -1.0], buyer: [-0.8, GROUND, -0.75], sacks: [1.35, GROUND, 0.5], cart: [-0.9, GROUND, -6.6], olive: [2.0, GROUND, -4.4], ledge: [1.3, GROUND, -3.65], washZ: -3.4, lantern: [-1.36, 1.28, -0.3] };
/** Upper room (SPOTS_FJ.upperRoom, 2026-12-12), stage-local chibi metres, heights above ground. Room x -3.6..3.6, back wall z -2.8, ceiling 2.7, walls run on to z 8 (eye or low camera).
 *  Long low table x tableX, z tableZ, top tableH; bench behind it z bench, top benchH. seats = 13 seat points (x -3..3, z -2.0): pose sit: 1, y: sitY, facing the lens; the table hides the legs.
 *  Centre seat seats[6] (x 0) has the cup in front of it and the big arched window behind it; wins = [[centre x, half width]] (sill winY[0], arch top winY[1]), niches = lamp niches x; door = stair opening in the right wall [z0, z1, h].
 *  stand = standing spot before the table; basin = foot-washing basin before the table's left end (pitcher and folded towel beside it), stool = low stool beside it (sit: 1, y about 0.14);
 *  niches = lamp niches either side of the centre window; hang = hanging lamp ring. Cameras stay inside the walls (|x| < 3.4): orbit the centre at az -35..35, dist up to 4. */
export const UPPER = { x: 3.6, back: -2.8, front: 8, h: 2.7, winY: [1.0, 2.1], wins: [[-1.25, 0.28], [0, 0.36], [1.25, 0.28]], niches: [-0.67, 0.67], door: [-1.6, -0.75, 1.75],
  tableX: [-3.15, 3.15], tableZ: [-1.6, -1.0], tableH: 0.4, bench: [-2.2, -1.85], benchH: 0.24, sitY: 0.16,
  seats: Array.from({ length: 13 }, (_, i) => [-3 + i * 0.5, GROUND, -2.0]), cup: [0, GROUND + 0.408, -1.3],
  bread: [[-2.65, -1.3], [-1.6, -1.25], [0.3, -1.22], [1.15, -1.28], [2.05, -1.3]], lamps: [-2.4, -0.45, 0.5, 2.3],
  stand: [0, GROUND, -0.35], basin: [-1.55, GROUND, -0.15], stool: [-0.85, GROUND, -0.2], hang: [0, 2.05, -0.6] };
/** Farm field (SPOTS_FJ.farmField, 2026-12-13, set-farm.js), stage-local chibi metres, heights above ground. Camera az 0 looks from +z down the rows (-z) toward the far post.
 *  fence = split-rail fence along x = fence.x (0) from z[0] to z[1] (posts every pitch, top rail h), the grass strip |x| < strip on both sides of it. gate = opening z[0]..z[1] in the fence
 *  (leaf hinged at z[1], ajar toward the neighbour side). plowField / nbField = x ranges of the plowman's field (x < 0, straight rows) and the neighbour's (x > 0, wiggly rows); both run z fieldZ.
 *  Row centres: plowman x = -(row0 + i * pitch), neighbour farmRowX(i, z) (wiggle about +(row0 + i * pitch)). Hero furrow = plowman row 1 (x = plowStart[0]), fresh dark soil, dead straight:
 *  plowStart -> plowEnd -> farPost are collinear. farPost = ground point of the tall post (postH, the tallest thing in the set, red rag at the top). neighbourRow = the neighbour's start point
 *  on his row 1 (his row runs at x = farmRowX(1, z)). talk = two-shot spots either side of the fence (plowman, neighbour). Props: plow(K, {pos, ry}) from set-farm.js (blade ground point;
 *  the grip is plowGrip behind it). headland = bare grass z range at the lens end (wides stand there). Moods farmDay / farmGolden / farmHarvest (harvest 1: gold wheat vs patchy).
 *  Checked (reels/_set_farm_proof): orbit az -35..35 at the eye-height medium (dist 3.4); wides (dist 7-9, h 1.9-2.2) at az 0..18; low (h 0.45) and high/top looking down the rows at az ~0.
 *  Gate clutter (sack, bucket, milk can, hay, trough) stands on the fence strip, so both row-1 corridors stay clear for the whole field. */
export const FARM = {
  fence: { x: 0, z: [-23.0, 3.0], h: 0.46, pitch: 1.2 }, strip: 0.46, gate: { x: 0, z: [-2.75, -1.75], h: 0.5 },
  plowField: [-5.9, -0.5], nbField: [0.5, 5.9], fieldZ: [-22.6, 4.4], row0: 0.72, pitch: 0.34, rows: 16,
  plowStart: [-1.06, GROUND, 2.4], plowEnd: [-1.06, GROUND, -19.6], farPost: [-1.06, GROUND, -21.7], postH: 3.6,
  neighbourRow: null, talk: [[-0.38, GROUND, 0.35], [0.38, GROUND, 0.35]], plowGrip: [0, 0.45, 0.56],
  headland: [4.4, 9.5], hedgeZ: -24.3, barn: [7.7, GROUND, -9.4], house: [-9.4, GROUND, -11.2],
  trees: [[-7.4, 2.6, 0.95], [9.6, -6.2, 0.9], [-9.8, -16.5, 0.85], [6.2, -25.6, 0.72], [-4.8, -25.8, 0.7], [11.4, 2.8, 1.0], [-12.6, -3.6, 0.95], [13.5, -15.0, 0.85], [-6.8, -27.5, 0.66], [3.2, -27.8, 0.62]],
};
/** x of the neighbour's row i at depth z (his wiggly furrows; row 1 = FARM.neighbourRow) */
export const farmRowX = (i, z) => Math.max(FARM.strip + 0.16, FARM.row0 + i * FARM.pitch + (0.2 + 0.08 * Math.sin(z * 0.13 + i * 0.7)) * Math.sin(z * 0.42 + i * 0.25) + 0.07 * Math.sin(z * 1.7 + i * 1.3) + 0.04 * Math.sin(z * 3.3 + i * 2.1));
FARM.neighbourRow = [farmRowX(1, 2.4), GROUND, 2.4];
export const HERE = [0, GROUND, 0];

const mixv = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k));
/** Eased keyframe track. keys [[f, number | array], ...] */
export function track(keys, f) {
  if (f <= keys[0][0]) return keys[0][1]; const n = keys.length - 1; if (f >= keys[n][0]) return keys[n][1];
  let i = 0; while (keys[i + 1][0] <= f) i++; return mixv(keys[i][1], keys[i + 1][1], ss(keys[i][0], keys[i + 1][0], f));
}
/** Deep blend of two pose objects: numbers and arrays mix, everything else switches at k = 0.5. */
export function blend(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b; const o = { ...a };
  for (const key of Object.keys(b)) { const x = a?.[key], y = b[key];
    o[key] = typeof y === 'number' && typeof x === 'number' ? lerp(x, y, k) : Array.isArray(y) && Array.isArray(x) && typeof y[0] === 'number' && x.length === y.length ? mixv(x, y, k)
      : y && x && typeof y === 'object' && typeof x === 'object' && !Array.isArray(y) ? blend(x, y, k) : (k < 0.5 && x !== undefined ? x : y); }
  return o;
}
const ARM0 = { a: 10, b: 6, fwd: 0 }, LEG0 = { lift: 0, step: 0, out: 0 };
/** Every numeric pose value at rest; seq() fills beats with it so a value one beat leaves out eases back instead of popping. */
export const REST = { y: 0, lean: 0, tilt: 0, sq: 1, crouch: 0, rise: 0, flare: 0, sway: 0, headDy: 0, look: [0, 0] };
const norm = (p) => ({ ...REST, ...p, arms: { L: { ...ARM0, ...(p.arms?.L ?? {}) }, R: { ...ARM0, ...(p.arms?.R ?? {}) } }, legs: { L: { ...LEG0, ...(p.legs?.L ?? {}) }, R: { ...LEG0, ...(p.legs?.R ?? {}) } } });
/** Acting beats. beats [[f0, (f) => posePart], ...]; each change blends over n frames (expressions switch at once, the body eases). */
export function seq(f, beats, n = 7) {
  let i = 0; while (i + 1 < beats.length && beats[i + 1][0] <= f) i++; const cur = norm(beats[i][1](f)); if (!i) return cur;
  const k = ss(beats[i][0], beats[i][0] + n, f); if (k >= 1) return cur; const out = blend(norm(beats[i - 1][1](f)), cur, k);
  for (const key of ['expr', 'mouth', 'fx']) if (key in cur) out[key] = cur[key]; return out;
}

// ---- arms (a = deg outward from straight down, b = elbow bend, fwd swings forward). The head is taller than the arms reach: "up" is a V beside it.
export const ARMS = {
  down: { a: 10, b: 6 }, relaxed: { a: 22, b: 6 }, hips: { a: 44, b: -104 }, up: { a: 118, b: 34 }, out: { a: 104, b: -40 }, shrug: { a: 70, b: -10 },
  chin: { a: 62, b: 142, fwd: 0.5, front: true }, point: { a: 96, b: 0, fwd: 0.15 },
};
export const wave = (f, speed = 0.5) => ({ a: 104, b: 52 + 24 * Math.sin(f * speed) });
export const both = (arm) => ({ L: arm, R: arm });

// ---- jump: 8 f crouch, air, 8 f landing squash. Returns { y (metres), sq, air 0|1, arm 0..1 }
export function jump(f, f0, { len = 36, h = 0.6 } = {}) {
  const t = f - f0, air = len - 16; if (t < 0 || t >= len) return { y: 0, sq: 1, air: 0, arm: 0 };
  if (t < 8) { const k = ss(0, 8, t); return { y: 0, sq: 1 - 0.15 * k, air: 0, arm: -0.1 * k }; }
  if (t < 8 + air) { const u = (t - 8) / air; return { y: h * 4 * u * (1 - u), sq: 1 + 0.11 * (2 * u - 1) ** 2, air: 1, arm: Math.sin(Math.PI * u) ** 0.4 }; }
  const k = (t - 8 - air) / 8; return { y: 0, sq: 1 - 0.17 * (1 - k) ** 2, air: 0, arm: 0 };
}
/** Pose part for one or more jumps (arms swing up to the V, feet tuck, skirt opens). */
export function jumping(f, starts, o) {
  let j = { y: 0, sq: 1, air: 0, arm: 0 }; for (const s of starts) { const q = jump(f, s, o); if (q.air || q.sq !== 1) j = q; }
  const up = lerp(14, 122, clamp(j.arm)) - 30 * Math.min(0, j.arm), bn = lerp(-14, 34, clamp(j.arm));
  return { y: j.y, sq: j.sq, air: j.air, arms: both({ a: up, b: bn }), legs: { L: { lift: 26 * j.air }, R: { lift: 34 * j.air } }, flare: 0.1 * j.air, headDy: -6 * j.air };
}
/** Small hop (metres) for a start, a flinch or a stomp. */
export const hop = (f, f0, len = 11, h = 0.16) => { const u = (f - f0) / len; return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; };

// ---- walking. keys [[f, [x, z]], ...]; equal neighbours = a pause. Starts and stops ease over ~8 f.
function trap(k, eIn, eOut) { const A = 1 - eIn / 2 - eOut / 2; let p; if (k < eIn) p = (k * k) / (2 * eIn); else if (k <= 1 - eOut) p = eIn / 2 + (k - eIn); else p = A - ((1 - k) ** 2) / (2 * eOut); return p / A; }
function along(keys, f) {
  const n = keys.length - 1, L = (i) => Math.hypot(keys[i + 1][1][0] - keys[i][1][0], keys[i + 1][1][1] - keys[i][1][1]); let dist = 0, lastDir = null;
  for (let i = 0; i < n; i++) {
    const [fa, a] = keys[i], [fb, b] = keys[i + 1], len = L(i); if (len < 1e-6) { if (f < fb) return { xz: a, dist, dir: lastDir }; continue; }
    const dir = Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R; lastDir = dir; if (f >= fb) { dist += len; continue; }
    const soft = Math.min(0.4, 8 / (fb - fa)), k = trap(clamp((f - fa) / (fb - fa)), i === 0 || L(i - 1) < 1e-6 ? soft : 0, i === n - 1 || L(i + 1) < 1e-6 ? soft : 0);
    return { xz: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], dist: dist + len * k, dir };
  }
  return { xz: keys[n][1], dist, dir: lastDir };
}
/** Walk along ground keys. Returns { pos, heading, dist, speed (m per frame) } plus the gait pose part in .gait */
export function walk(keys, f, { y = GROUND, stride = 0.3 } = {}) {
  const a = along(keys, f), b = along(keys, f + 1), speed = Math.abs(b.dist - a.dist), amp = clamp(speed / 0.018), ph = (a.dist / stride) * 2 * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
  let first = null; for (let i = 0; i < keys.length - 1 && first == null; i++) { const dx = keys[i + 1][1][0] - keys[i][1][0], dz = keys[i + 1][1][1] - keys[i][1][1]; if (Math.hypot(dx, dz) > 1e-6) first = Math.atan2(dx, dz) / D2R; }
  const gait = { legs: { L: { lift: 36 * Math.max(0, s) * amp, step: 26 * c * amp }, R: { lift: 36 * Math.max(0, -s) * amp, step: -26 * c * amp } }, rise: 10 * Math.abs(s) * amp, tilt: 3.5 * s * amp, sway: 9 * s * amp, lean: 3 * amp,
    arms: { L: { a: 20, b: 8, fwd: -0.55 * c * amp }, R: { a: 20, b: 8, fwd: 0.55 * c * amp } } };
  return { pos: [a.xz[0], y, a.xz[1]], heading: a.dir ?? first ?? 0, dist: a.dist, speed, gait };
}

// ---- small life
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** Blink 0..1. With no list it blinks about every 2.5 s (seeded). */
export function blink(f, at, seed = 1) { const list = at ?? Array.from({ length: 12 }, (_, i) => Math.round(40 + i * 74 + 30 * hash(i + seed * 9.7))); return clamp(Math.max(0, ...list.map((b) => 1 - Math.abs(f - b - 2) / 3))); }
/** Effect windows. list [[name, f0, f1], ...] with name heart | note | steam | zzz | gloom | sweat | tears */
export function fx(f, list) { const o = []; for (const [name, a, b] of list) if (f >= a && f < b) o.push({ name, t: name === 'tears' ? (f - a) / 30 : (f - a) / (b - a) }); return o; }
/** Talking mouth for spoken spans [[f0, f1], ...] (shot-local). Returns a mouth shape, or undefined when silent. */
export function talk(f, spans) { const S = ['A', 'MBP', 'E', 'O', 'rest', 'A', 'U', 'MBP', 'E', 'rest']; for (const [a, b] of spans) if (f >= a && f < b) return S[Math.floor((f - a) / 3) % S.length]; return undefined; }

// ---- camera. Calm by rule: a setup change eases over >= 45 f (1.5 s); cuts happen between shots, not inside one.
/** Setup around a ground point: az deg (0 = camera on +z of the target), dist m, h camera height above ground, lookH height looked at. */
export function orbit(at, { az = 30, dist = 3.6, h = 0.95, lookH = 0.95, fov = 40, roll = 0 } = {}) {
  return { pos: [at[0] + dist * Math.sin(az * D2R), at[1] + h, at[2] + dist * Math.cos(az * D2R)], look: [at[0], at[1] + lookH, at[2]], fov, roll };
}
/** keys [[f, setup, ease = 54], ...]: setup i is reached at f, easing in over `ease` frames (never under 45). */
export function camTrack(keys, f) {
  let c = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [fi, s, e = 54] = keys[i], k = ss(fi - Math.max(45, e), fi, f); if (k > 0) c = { pos: mixv(c.pos, s.pos, k), look: mixv(c.look, s.look, k), fov: lerp(c.fov, s.fov, k), roll: lerp(c.roll ?? 0, s.roll ?? 0, k) }; }
  return c;
}
/** Camera-relative yaw (rig3) for a world heading. */
export function yawFor(pos, heading, camPos) { return heading - Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]) / D2R; }

// =====================================================================================================================
// STORY-SHORT KIT (2026-11-30). Rules and measured targets: docs/research/voxel-chibi-story-playbook.md.
// For reels with timeline.continuity = "story_short": a new composition about every 3 s, moves that start on a spoken
// word, short holds with drift, several characters reacting to each other, props, moods (time of day).
// The calm kit above (camTrack, eases >= 45 f) stays for reels that ask for a calm camera.
// =====================================================================================================================

// ---- camera grammar -------------------------------------------------------------------------------------------------
/** Frames a move takes. Measured on the reference shorts: whips 4-10 f, push-ins 8-16 f, pull-back reveals 20-30 f. */
export const PACE = { whip: 7, push: 14, reveal: 26, settle: 40 };
const camMix = (a, b, k) => ({ pos: mixv(a.pos, b.pos, k), look: mixv(a.look, b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
/** Camera path for one shot. keys [[f, setup, how], ...]: the move to `setup` STARTS at f (put f on the spoken word).
 *  how: 'cut' | 'whip' | 'push' | 'reveal' | 'settle' | frames (number). The first key is the opening setup. */
export function camPath(keys, f) {
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [fi, s, how = 'push'] = keys[i], n = how === 'cut' ? 0 : typeof how === 'number' ? how : PACE[how] ?? PACE.push;
    if (f < fi) break;
    if (!n || f >= fi + n) { c = s; continue; }
    c = camMix(c, s, how === 'whip' ? eio((f - fi) / n) : ss(fi, fi + n, f));
  }
  return c;
}
/** Slow life on a held setup so the frame is never dead: creeps toward the subject (push per second, 0.02 = 2 %), arcs (deg per second), rises (m per second). */
export function drift(c, f, { push = 0.02, arc = 0, rise = 0 } = {}) {
  if (globalThis.__chibiLifeCam) return c;   // life layer (life.mjs) is moving this camera: no double drift
  const t = f / 30, k = Math.max(0.2, 1 - push * t), a = arc * t * D2R, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + (dx * Math.cos(a) + dz * Math.sin(a)) * k, c.look[1] + (c.pos[1] - c.look[1]) * k + rise * t, c.look[2] + (-dx * Math.sin(a) + dz * Math.cos(a)) * k] };
}
/** Shot sizes around a ground point for a figure `tall` metres high (cast about 1.0, Scholar 1.45). angle: 'eye' | 'low' | 'high' | 'top'. dutch in degrees.
 *  macro = an object in the hand or on the ground; close = face; mid = waist up; full = whole figure; wide = figure small in the set; vista = the place. */
export function shotCam(at, size = 'full', { az = 20, tall = 1.0, angle = 'eye', dutch = 0, fov, lookH, side = 0 } = {}) {
  const S = { macro: [1.1, 0.5, 30], close: [2.2, 0.72, 34], mid: [3.0, 0.62, 38], full: [4.3, 0.5, 40], wide: [7, 0.6, 44], vista: [15, 1.2, 50] }[size] ?? [4.3, 0.5, 40];
  const dist = size === 'vista' ? S[0] : S[0] * tall, lh = (lookH ?? S[1]) * tall;
  const h = angle === 'low' ? 0.38 * tall : angle === 'high' ? 1.9 * tall + dist * 0.25 : angle === 'top' ? dist * 0.9 : lh + 0.05 * dist;
  const c = orbit(at, { az, dist, h, lookH: lh, fov: fov ?? S[2], roll: dutch * D2R });
  if (side) { const r = [Math.cos(az * D2R), 0, -Math.sin(az * D2R)]; c.look = [c.look[0] + r[0] * side, c.look[1], c.look[2] + r[2] * side]; c.pos = [c.pos[0] + r[0] * side, c.pos[1], c.pos[2] + r[2] * side]; }
  return c;
}
/** Midpoint of ground points (frame a pair or a group). */
export const mid = (...pts) => pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);

// ---- acting: characters are never still, act the spoken verb, and react a few frames apart --------------------------
/** Breathing and tiny head life; blend it under every pose (seed differs per character). */
export const idle = (f, seed = 0) => (globalThis.__chibiLifeActors ? {} : { sq: 1 + 0.012 * Math.sin(f * 0.21 + seed * 2.1), headDy: 1.6 * Math.sin(f * 0.21 + seed * 2.1 + 0.6), tilt: 1.4 * Math.sin(f * 0.085 + seed * 5.3) });
/** Expression by frame: list [[f, 'name'], ...] (a swap, then a hold). */
export function faces(f, list) { let e = list[0][1]; for (const [a, n] of list) if (f >= a) e = n; return e; }
/** 3-frame squash pop for an expression change or a hit at f0 (multiply into sq). */
// interpolates the table so fractional frames (time-remapped perf wrappers) never index undefined -> NaN squash (rig draws 2x)
export const pop = (f, f0, amt = 0.07) => { const t = f - f0; if (t < 0 || t > 5) return 1; const T = [-1, 0.9, 0.5, 0.2, 0.05, 0], i = Math.min(4, Math.floor(t)); return 1 + amt * lerp(T[i], T[i + 1], t - i); };
/** Offset in frames for the i-th member of a group reaction (never in sync). */
export const stagger = (i, step = 3) => i * step;
/** Heading (deg) to face a ground target from pos. */
export const faceTo = (pos, target) => Math.atan2(target[0] - pos[0], target[2] - pos[2]) / D2R;
/** Envelope: 0 to 1 over `att` frames from f0, hold, back to 0 over `rel` frames ending at f1. */
export const env = (f, f0, f1, att = 4, rel = 8) => clamp(Math.min((f - f0) / att, (f1 - f) / rel));
/** Flinch / start at f0: jerk back, small hop, squash. Returns a pose part. */
export function flinch(f, f0, amt = 1) { const t = f - f0; if (t < 0 || t > 16) return {}; const k = t < 2 ? t / 2 : Math.exp(-(t - 2) / 4); return { lean: -11 * k * amt, y: hop(f, f0, 9, 0.12 * amt), sq: 1 + 0.06 * k * amt, headDy: -8 * k * amt }; }
/** Nod n times from f0 (8 f per nod). */
export function nod(f, f0, n = 2) { const t = f - f0; return t < 0 || t > n * 8 ? {} : { headDy: 9 * Math.abs(Math.sin((t / 8) * Math.PI)) }; }
/** Head shake "no" from f0. */
export function shake(f, f0, n = 2) { const t = f - f0; return t < 0 || t > n * 8 ? {} : { tilt: 7 * Math.sin((t / 8) * 2 * Math.PI), look: [0.8 * Math.sin((t / 8) * 2 * Math.PI), 0] }; }
/** Laughing bounce between f0 and f1: the whole body pumps, head back. */
export function laugh(f, f0, f1) { const k = env(f, f0, f1, 3, 6); return k <= 0 ? {} : { rise: 9 * k * Math.abs(Math.sin(f * 0.9)), sq: 1 + 0.035 * k * Math.sin(f * 1.8), lean: -5 * k, tilt: 3 * k * Math.sin(f * 0.45) }; }
/** Stiff-as-a-plank fall from f0 (dir +1 falls to screen right): 14 f fall, one small bounce, then lies there. */
export function topple(f, f0, dir = 1) { const t = f - f0; if (t < 0) return {}; const k = t < 14 ? (t / 14) ** 2.4 : 1 - (t < 20 ? 0.05 * Math.sin(((t - 14) / 6) * Math.PI) : 0); return { lean: 86 * dir * k }; }
/** One-arm tool swing (axe, pick, sword, hammer) starting at f0: wind-up, strike, recover. hit is true on the contact frame. */
export function swing(f, f0, { wind = 7, strike = 3, rec = 9 } = {}) {
  const t = f - f0; if (t < 0 || t > wind + strike + rec) return { arm: null, lean: 0, hit: false };
  const up = t < wind ? ss(0, wind, t) : t < wind + strike ? 1 - (t - wind) / strike : 0, down = t >= wind ? clamp((t - wind) / strike) * (1 - ss(wind + strike, wind + strike + rec, t)) : 0;
  return { arm: { a: lerp(30, 150, up) - 20 * down, b: lerp(10, 40, up), fwd: 0.2 + 0.7 * down, front: true }, lean: -8 * up + 14 * down, hit: t === wind + strike };
}
/** Sneaking walk: bent knees, hunched, short steps. Same keys as walk(). */
export function creep(keys, f) { const w = walk(keys, f, { stride: 0.17 }); return { ...w, gait: { ...w.gait, crouch: 26, lean: 9, rise: w.gait.rise * 1.6, arms: both({ a: 34, b: 70, fwd: 0.5 }) } }; }
/** Run: longer stride, forward lean, arms pumping. Same keys as walk(). */
export function run(keys, f) {
  const w = walk(keys, f, { stride: 0.44 }), g = w.gait;
  return { ...w, gait: { ...g, lean: g.lean * 4, rise: g.rise * 1.5, legs: { L: { lift: g.legs.L.lift * 1.5, step: g.legs.L.step * 1.3 }, R: { lift: g.legs.R.lift * 1.5, step: g.legs.R.step * 1.3 } }, arms: { L: { a: 30, b: 80, fwd: g.arms.L.fwd * 1.6 }, R: { a: 30, b: 80, fwd: g.arms.R.fwd * 1.6 } } } };
}
const ADD = ['y', 'lean', 'tilt', 'headDy', 'rise', 'crouch', 'sway'];
/** Merge pose parts left to right: y, lean, tilt, headDy, rise, crouch and sway add; sq multiplies; everything else overrides. */
export function mix(...parts) {
  const o = {};
  for (const p of parts) for (const [k, v] of Object.entries(p ?? {})) {
    if (v == null) continue;
    if (typeof v === 'number' && typeof o[k] === 'number') o[k] = k === 'sq' ? o[k] * v : ADD.includes(k) ? o[k] + v : v; else o[k] = v;
  }
  return o;
}

// ---- moods: time of day and weather as a grade over the golden-hour town (applied by shot2d; the cards take the tint too) ----
/** gain / lift colours, sat, exposure, vig; hour = the same mood on the Fjällbacka clock (that set uses only hour, sat, vig and the fj extras:
 *  rain 0..1 = rain streaks + dark choppy sea, fjGain = grade gain, fjExposure = multiplier on the world's own exposure). Export `MOOD = "night"` or `mood(f)` (a name, or moodMix(a, b, k)) from a perf. */
export const MOODS = {
  golden: { gain: '#ffffff', lift: '#000000', sat: 1.05, exposure: 1.0, vig: 0.18, hour: 20.5 },
  day:    { gain: '#eaf2ff', lift: '#000308', sat: 1.12, exposure: 1.12, vig: 0.12, hour: 13.5 },
  dawn:   { gain: '#ffdcc8', lift: '#0c0508', sat: 0.98, exposure: 0.92, vig: 0.22, hour: 5.3 },
  dusk:   { gain: '#dcbcee', lift: '#0a0616', sat: 1.1, exposure: 0.94, vig: 0.24, hour: 21.6 },
  night:  { gain: '#93a6f2', lift: '#070b20', sat: 0.95, exposure: 0.86, vig: 0.32, hour: 23.5 },
  storm:  { gain: '#b4c4d6', lift: '#0c1220', sat: 0.7, exposure: 1.05, vig: 0.3, hour: 15 },
  dream:  { gain: '#fff2e2', lift: '#000000', sat: 0.95, exposure: 1.0, vig: 0.62, hour: 20.5 },   // imagined / hypothetical scene: heavy dark corners
  candle: { gain: '#ffb880', lift: '#0a0604', sat: 0.9, exposure: 0.8, vig: 0.42, hour: 23.5, bulb: 0.06, card: [1, 0.8, 0.56] },   // night by candle light (interior sets): bulb = room lamp level 0..1, card = card light colour; pair with K.candle
  winterNight: { gain: '#9fb2f0', lift: '#060a1c', sat: 0.8, exposure: 0.84, vig: 0.34, hour: 23.6, fjGain: '#c4d2f4', fjExposure: 0.95, card: [0.74, 0.83, 1.0], snow: 0.5, key: 1, fog: '#3a4862' },   // Asperen sets: cold moonlight, blue cards, light snowfall (snow 0..1), key = moonlight 1 / dawn 0, fog = fog-ring colour
  winterDawn:  { gain: '#ffd8d4', lift: '#0c0608', sat: 0.82, exposure: 0.95, vig: 0.26, hour: 5.5, fjGain: '#ffe2de', fjExposure: 1.0, card: [1.0, 0.88, 0.88], snow: 0, key: 0, fog: '#b2a3ad' },        // pale pink-grey dawn, no snowfall
  jungleDay:    { gain: '#fff6e8', lift: '#020400', sat: 1.16, exposure: 1.05, vig: 0.14, hour: 13.5, fjGain: '#fff4e2', fjExposure: 1.0, card: [1.0, 0.97, 0.88], fog: '#c3d1a2', key: 1 },   // jungle sets: humid noon, green-cream haze (fog = haze-ring colour, key = sun 1 / dusk 0)
  jungleGolden: { gain: '#ffefd8', lift: '#060300', sat: 1.14, exposure: 1.0, vig: 0.2, hour: 20.5, fjGain: '#ffe8c8', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#e2bf86', key: 0.8 },     // late sun, honey haze
  jungleDusk:   { gain: '#e9bfd0', lift: '#0a0412', sat: 1.06, exposure: 0.95, vig: 0.28, hour: 21.6, fjGain: '#ffd0c0', fjExposure: 0.95, card: [0.98, 0.8, 0.78], fog: '#946c86', key: 0.3 },   // violet-pink after sunset; pair with K.fire
  bristolDawn:    { gain: '#f4dcc8', lift: '#08060a', sat: 0.96, exposure: 0.95, vig: 0.24, hour: 5.5, fjGain: '#f8dfc8', fjExposure: 0.98, card: [0.96, 0.88, 0.82], fog: '#b8a8a0', key: 0.55 },   // cool-warm early Bristol dawn mist
  bristolMorning: { gain: '#fff4e0', lift: '#040302', sat: 1.08, exposure: 1.04, vig: 0.16, hour: 8.5, fjGain: '#fff2d8', fjExposure: 1.02, card: [1.0, 0.95, 0.86], fog: '#e6d8be', key: 1.0 },     // bright golden morning light through orphanage windows
  // Gospel sets (2026-12-12): key = sun / daylight 1 .. 0 night; fog = haze-ring colour
  jerusalemDay:    { gain: '#fff4e2', lift: '#040200', sat: 1.2, exposure: 1.05, vig: 0.16, hour: 10.5, fjGain: '#fff2dc', fjExposure: 1.02, card: [1.0, 0.95, 0.86], fog: '#ead7b0', key: 1 },     // bright dry morning, cream haze
  jerusalemGolden: { gain: '#ffe6c6', lift: '#060300', sat: 1.12, exposure: 1.0, vig: 0.2, hour: 19.5, fjGain: '#ffe4c0', fjExposure: 1.0, card: [1.0, 0.88, 0.72], fog: '#e6b880', key: 0.75 },   // late sun, honey haze
  jerusalemNight:  { gain: '#bcc4f2', lift: '#080a1c', sat: 1.02, exposure: 0.9, vig: 0.32, hour: 23.5, fjGain: '#c0ccf2', fjExposure: 0.9, card: [0.86, 0.84, 1.0], fog: '#232a44', key: 0.06 },   // moonlit lane, the stall lantern is the warm source
  upperRoomNight:  { gain: '#ffe2c0', lift: '#0a0604', sat: 1.0, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#ffe6c8', fjExposure: 1.0, card: [1.0, 0.84, 0.62], fog: '#120c08', key: 0 },      // oil lamps only, blue night in the windows
  upperRoomDay:    { gain: '#fff2e0', lift: '#040302', sat: 1.04, exposure: 1.03, vig: 0.22, hour: 23.5, fjGain: '#fff2e0', fjExposure: 1.0, card: [1.0, 0.93, 0.82], fog: '#e0cba4', key: 1 },     // daylight through the arched windows
  stormNight: { gain: '#8796c8', lift: '#060912', sat: 0.62, exposure: 0.8, vig: 0.4, hour: 23.2, rain: 1, fjGain: '#a4b4e4', fjExposure: 0.8 },   // Fjällbacka: rain streaks, dark choppy sea, colder and darker than night
  // Bible Part-2 sets (2026-12-08): closed sets (card ignores the hour); night hours so the set's own lights rule; fog = ring colour
  furnaceGlow:   { gain: '#ffe2c4', lift: '#0a0402', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#ffe6cc', fjExposure: 1.0, card: [1.0, 0.86, 0.66], fog: '#3a1a0c', key: 0 },   // inside the kiln: amber flames all round, warm cards
  stormBeam:     { gain: '#ccd2dc', lift: '#0c1016', sat: 0.85, exposure: 1.12, vig: 0.28, hour: 23.0, fjGain: '#cfd6e4', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#2a3038', key: 0 },    // dark storm clouds, one warm beam on the actor (K.beam)
  cellDawnLight: { gain: '#ffe6cc', lift: '#080504', sat: 1.0, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#ffead2', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#120d0a', key: 0 },   // dark stone cell slowly filled by warm light (K.beam from the window)
  // farm field (2026-12-13, set-farm.js): key = sun 1 day .. golden 0.7; fog = haze over the hills; harvest 0 = plowed soil, 1 = gold wheat (plowman) vs patchy stalks (neighbour), between = the wheat growing
  farmDay:     { gain: '#fffaf0', lift: '#020300', sat: 1.12, exposure: 1.04, vig: 0.14, hour: 11.0, fjGain: '#fff8ea', fjExposure: 1.0, card: [1.0, 0.97, 0.9], fog: '#c9dcea', key: 1, harvest: 0 },     // clear spring morning, blue sky, dark turned soil
  farmGolden:  { gain: '#ffeed8', lift: '#060300', sat: 1.12, exposure: 1.0, vig: 0.2, hour: 19.6, fjGain: '#ffe8cc', fjExposure: 1.0, card: [1.0, 0.9, 0.76], fog: '#efc48e', key: 0.72, harvest: 0 },  // late sun over the plowed fields, long shadows
  farmHarvest: { gain: '#fff0d6', lift: '#050300', sat: 1.16, exposure: 1.02, vig: 0.2, hour: 19.2, fjGain: '#ffeccc', fjExposure: 1.0, card: [1.0, 0.92, 0.78], fog: '#f2cc96', key: 0.78, harvest: 1 },  // harvest evening: gold wheat rows vs the neighbour's patchy field
};
Object.assign(MOODS, SHORE_MOODS);
Object.assign(MOODS, DOCK_MOODS);
Object.assign(MOODS, COUNCIL_MOODS);
Object.assign(MOODS, STREET_MOODS); // @reel nobody-went-home
Object.assign(MOODS, BOSTONROOMS_MOODS); // @reel nobody-went-home
Object.assign(MOODS, TYRE_MOODS); // @reel crumbs-under-the-table
Object.assign(MOODS, POLYCARP_MOODS); // @reel he-fed-the-soldiers
Object.assign(MOODS, BETH_MOODS); // @reel no-innkeeper
Object.assign(MOODS, FIGTREE_MOODS); // @reel cursed-fig-tree
Object.assign(MOODS, CAFE_MOODS); // @reel forty-minutes-late
Object.assign(MOODS, HEZRECORD_MOODS); // @reel win-no-ending
Object.assign(MOODS, HEZCITY_MOODS); // @reel win-no-ending
Object.assign(MOODS, HEZMUSEUM_MOODS); // @reel win-no-ending
Object.assign(MOODS, NILE_MOODS); // @reel rowed-wrong-way
Object.assign(MOODS, PRAETORIUM_MOODS); // @reel name-under-stairs
Object.assign(MOODS, CAESAREA_MOODS); // @reel name-under-stairs
Object.assign(MOODS, NEEDLEROAD_MOODS); // @reel gate-never-there
Object.assign(MOODS, SHEPHILL_MOODS); // @reel sky-sang
Object.assign(MOODS, QUMRAN_MOODS); // @reel rock-tested-bible
Object.assign(MOODS, SILOAMCUT_MOODS); // @reel fell-in-the-dark
Object.assign(MOODS, DHIBAN_MOODS, DHIBAN_ROOM_MOODS); // @reel stone-broke-pieces
Object.assign(MOODS, AMIENS_MOODS); // @reel half-a-coat
Object.assign(MOODS, BETHDIG_MOODS); // @reel pool-five-porches
Object.assign(MOODS, BETHESDA_MOODS); // @reel pool-five-porches
Object.assign(MOODS, UR_MOODS); // @reel prize-third-place
Object.assign(MOODS, HALL_MOODS); // @reel prize-third-place
Object.assign(MOODS, BABNIGHT_MOODS); // @reel prize-third-place
Object.assign(MOODS, LHC_HOUSE_MOODS); // @reel letter-he-carried
Object.assign(MOODS, LHC_ROAD_MOODS); // @reel letter-he-carried
Object.assign(MOODS, LHC_ROOM_MOODS); // @reel letter-he-carried
Object.assign(MOODS, LHC_DINER_MOODS); // @reel letter-he-carried
Object.assign(MOODS, GN_MOODS); // @reel answer-that-ended-it
Object.assign(MOODS, SILOAM_MOODS); // @reel fell-in-the-dark
Object.assign(MOODS, MOUTH_MOODS, BEACH_MOODS); // @reel fell-in-the-dark
Object.assign(MOODS, BHALL_MOODS); // @reel nobody-went-home
const hex3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
/** Blend two moods (names or objects), k 0..1: time passing inside one shot. */
export function moodMix(a, b, k) {
  const A = typeof a === 'string' ? MOODS[a] : a, B = typeof b === 'string' ? MOODS[b] : b, t = clamp(k);
  return { gain: toHex(mixv(hex3(A.gain), hex3(B.gain), t)), lift: toHex(mixv(hex3(A.lift), hex3(B.lift), t)), sat: lerp(A.sat, B.sat, t), exposure: lerp(A.exposure, B.exposure, t), vig: lerp(A.vig, B.vig, t),
    ...(A.hour != null && B.hour != null ? { hour: A.hour + (((B.hour - A.hour + 36) % 24) - 12) * t } : {}),
    rain: lerp(A.rain ?? 0, B.rain ?? 0, t), fjExposure: lerp(A.fjExposure ?? 1, B.fjExposure ?? 1, t), fjGain: toHex(mixv(hex3(A.fjGain ?? '#ffffff'), hex3(B.fjGain ?? '#ffffff'), t)),
    bulb: lerp(A.bulb ?? 1, B.bulb ?? 1, t), ...(A.snow != null || B.snow != null ? { snow: lerp(A.snow ?? 0, B.snow ?? 0, t) } : {}), ...(A.key != null || B.key != null ? { key: lerp(A.key ?? 1, B.key ?? 1, t) } : {}),
    ...(A.fog || B.fog ? { fog: toHex(mixv(hex3(A.fog ?? B.fog), hex3(B.fog ?? A.fog), t)) } : {}), ...(A.harvest != null || B.harvest != null ? { harvest: lerp(A.harvest ?? 0, B.harvest ?? 0, t) } : {}), ...((t < 0.5 ? A.card : B.card) ? { card: t < 0.5 ? A.card : B.card } : {}) };   // hour takes the short way round midnight
}
