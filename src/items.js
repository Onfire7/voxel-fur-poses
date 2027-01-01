/**
 * Things an avatar can hold. `RAISED` items are in the raised right hand, next
 * to the head, all others between both hands in front of the chest.
 */
import { animated, colored } from './draw.js';
import { box, flat, FUR } from './voxel.js';

const INK = '#2b2a33';
const WHITE = '#ffffff';

/** Lifts the cup to the mouth, and the arms with it. */
const SIP = { translateY: [[0, 0], [58, -7], [61, -13], [84, -7], [87, 0]] };
export const sipping = (children) => animated('sip', 6, SIP, children);

const heart = (x, y, s) =>
  flat(
    [
      [x + s, y, s, s], [x + 3 * s, y, s, s],
      [x, y + s, 5 * s, s], [x + s, y + 2 * s, 3 * s, s], [x + 2 * s, y + 3 * s, s, s],
    ],
    FUR,
  );

const cup = () => [
  sipping([
    colored('item', box(49.5, 90, 11, 12, 6)),
    ...flat([[49.5, 93, 11, 2.5]], WHITE, 0.45),
    // What is left to drink, on the top face.
    { name: 'path', type: 'element', attributes: { d: 'M52 89.2H60.2L64.2 86H56z', fill: '#5a3a26' } },
  ]),
];

const book = () => [
  colored('item', box(39.5, 87.5, 30, 16, 2.5)),
  ...flat([[53.75, 87.5, 1.5, 16]], '#000000', 0.22),
  ...flat([[42, 90, 9, 2.5], [42, 94, 6, 1.5]], WHITE, 0.6),
  // Pages, seen from above.
  { name: 'path', type: 'element', attributes: { d: 'M40.5 87H69L70.8 85.6H42.3z', fill: '#fbf7ec' } },
];

const phone = () => [
  colored('item', box(48, 84.5, 14, 22, 2)),
  ...flat([[49.75, 86.25, 5, 5]], INK),
  ...flat([[51, 87.5, 1.25, 1.25]], WHITE, 0.8),
];

const controller = () => [
  colored('item', [...box(43, 96, 23.5, 7.5, 4), ...box(46, 94, 17.5, 4, 4)]),
  // Stick and buttons.
  ...flat([[53.25, 97.5, 1.25, 3.75], [52, 98.75, 3.75, 1.25]], INK),
  ...flat([[57.25, 97.5, 1.75, 1.75], [57.25, 100, 1.75, 1.75]], WHITE, 0.9),
];

const flower = () => [
  ...box(17, 48, 2.5, 20, 1, '#3f9b57'),
  ...box(19.5, 56, 5, 2.5, 1, '#3f9b57'),
  colored('item', [
    ...box(15.75, 35, 5, 15, 2),
    ...box(10.75, 40, 15, 5, 2),
  ]),
  ...box(15.75, 40, 5, 5, 2.5, '#ffd257'),
];

const balloon = () => [
  animated(
    'bob',
    5,
    {
      translateX: [[0, 0], [25, 1.75], [50, 0], [75, -1.75]],
      translateY: [[0, 0], [20, -1.5], [45, 0.5], [70, -1]],
    },
    [
      // Ends behind the hand, which hides the loose end while it moves.
      ...flat([[17.75, 29, 1, 40]], '#7d7a86'),
      colored('item', [
        ...box(16.5, 27, 3.5, 3, 1),
        ...box(11.5, 7, 13.5, 20.5, 4),
        ...box(9, 9.5, 18.5, 15, 4),
      ]),
      ...flat([[11.5, 12, 2.5, 5]], WHITE, 0.55),
    ],
    'easeInOut',
  ),
];

const sign = () => [
  ...box(16.5, 48, 3.5, 20, 1.5, '#b98a5a'),
  colored('item', box(4.5, 27.5, 27.5, 22.5, 2)),
  ...flat([[7, 30, 22.5, 17.5]], '#fffaf0'),
  colored('item', heart(12, 34, 2.5)),
];

export const ITEMS = { cup, book, phone, flower, balloon, controller, sign };
export const RAISED = ['flower', 'balloon', 'sign'];
export const SIPPED = ['cup'];
/** Held by the edges, with the hands further apart. */
export const WIDE = ['book'];
export const CARRIED = Object.keys(ITEMS)
  .filter((name) => ![...RAISED, ...SIPPED, ...WIDE].includes(name));
export const ITEM_COLORS = ['#e5484d', '#f2a33a', '#2f9e6e', '#3b82f6', '#8b5cf6', '#ec6fa7'];
