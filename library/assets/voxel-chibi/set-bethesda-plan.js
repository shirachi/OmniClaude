// @reel pool-five-porches
// set-bethesda-plan.js: the one ground plan of the Pool of Bethesda, shared by set-bethesda.js (living pool), set-bethesda-dig.js (1800s dig, gold porches) and the perfs.
// Stage-local chibi metres, ground y -0.8, camera az 0 = lens on +z looking toward -z. Two pools SIDE BY SIDE split by a wall that runs along z: from above it is a box with a line through it.
// Imports nothing, touches no browser global.
export const G = -0.8;
export const PLAN = {
  box: { x0: -3.3, x1: 7.9, z0: -1.9, z1: 8.5 }, centre: [2.3, G, 3.3],
  pool1: { x0: -1.5, x1: 1.5, z0: 0.3, z1: 6.7 }, pool2: { x0: 3.1, x1: 6.1, z0: 0.3, z1: 6.7 }, waterY: G - 0.14, floorY: G - 1.1,
  // five porches in counting order: footprint, column row(s), roof strip. The open ledge between columns and water is where people wait.
  porches: [
    { id: 1, name: 'north', x0: -3.3, x1: 7.9, z0: -1.9, z1: 0.3, cols: { z: [-0.6] }, roof: { z0: -1.9, z1: -0.45 } },
    { id: 2, name: 'west', x0: -3.3, x1: -1.5, z0: -1.9, z1: 8.5, cols: { x: [-2.0] }, roof: { x0: -3.3, x1: -1.85 } },
    { id: 3, name: 'south', x0: -3.3, x1: 7.9, z0: 6.7, z1: 8.5, cols: { z: [7.2] }, roof: { z0: 7.05, z1: 8.5 } },
    { id: 4, name: 'east', x0: 6.1, x1: 7.9, z0: -1.9, z1: 8.5, cols: { x: [6.6] }, roof: { x0: 6.45, x1: 7.9 } },
    { id: 5, name: 'middle', x0: 1.5, x1: 3.1, z0: -1.9, z1: 8.5, cols: { x: [1.95, 2.65] }, roof: { x0: 1.7, x1: 2.9 } },
  ],
  eave: 1.8,                                   // roof underside above G; ridge about 2.15
  // marks: man = beside the water on his mat (north ledge); jesus = where Jesus stands / kneels; west and middle = seats for the waiting crowd facing the water
  man: [0, G, 0.02], jesus: [0.62, G, -0.12], west: [[-1.72, G, 1.0], [-1.72, G, 2.0], [-1.72, G, 3.1]], middle: [[1.72, G, 0.9], [1.72, G, 1.9], [1.72, G, 3.0]], north: [[-1.1, G, -0.25], [1.15, G, -0.25]],
};
/** THE top camera, the same in both sets and for the parchment drawing. Roof corners (2 m up) land at x 44..1036, y 236..1063 of 1080x1920. */
export const TOP = { pos: [2.3, G + 29, 14], look: [2.3, G, 6.8], fov: 43, roll: 0 };
