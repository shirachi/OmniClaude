// Action library (docs/longform.md §6). Stage track entries name these: {f, action: 'walk', to: 'rail', dur: 120}
import idle from './idle.mjs'; import talk from './talk.mjs'; import walk from './walk.mjs'; import turn_to_face from './turn_to_face.mjs';
import kneel from './kneel.mjs'; import point_at_card from './point_at_card.mjs'; import write from './write.mjs'; import sleep from './sleep.mjs';
export const ACTIONS = { idle, talk, walk, turn_to_face, kneel, point_at_card, write, sleep };
