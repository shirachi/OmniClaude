// sleep: seated on the ground, legs out in front, back resting against something behind (a trunk), head sunk, eyes closed.
export default function sleep(t, p) {
  return { crouch: 74, lean: p.lean ?? -13, tilt: 9 + Math.sin(t / 40) * 1.2, expr: { eyes: 'closed', brows: 'neutral', mouth: 'smile' }, extra: false,
    legs: { L: { foot: [92, -2] }, R: { foot: [112, -2] } }, arms: { R: { a: 20, b: 50 }, front: { R: true } } };
}
