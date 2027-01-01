/**
 * What both arms do, independent of the pose.
 *
 * An arm is drawn in two layers: the part at the shoulder belongs to the
 * outfit and is below the head, everything raised or reaching forward is in
 * front of head, hair and ears. Sleeves have no color of their own, they
 * inherit it from the outfit.
 */
import { animated, armBox, stripes } from './draw.js';
import { CARRIED, RAISED, SIPPED, sipping, WIDE } from './items.js';

const SIZE = 7.5;
/** Front of a raised arm: the elbow's top, and the wrist. */
const ELBOW = 86;
const WRIST = 71.5;
/** Cheering arms are longer, so that they differ from raised ones. */
const CHEER_WRIST = 66.5;

/**
 * Sides are the avatar's own: its right hand is on the left of the image.
 * `down` is where Voxel Art draws the arm, `up` where the raised forearm goes:
 * right next to the head, which is wider than the shoulders.
 */
export const SIDES = {
  right: { down: 32.5, up: 14.5 },
  left: { down: 80, up: 99.5 },
};

/** What each arm does, by the `arms` variant. The first is the default. */
export const ARMS = {
  down: { right: 'down', left: 'down' },
  leftUp: { right: 'down', left: 'up' },
  rightUp: { right: 'up', left: 'down' },
  bothUp: { right: 'up', left: 'up' },
  waving: { right: 'wave', left: 'down' },
  cheering: { right: 'cheer', left: 'cheer' },
  onHips: { right: 'hips', left: 'hips' },
  holding: undefined, // Depends on the item, see `usesOf`.
};
const HOLDING = [
  { items: RAISED, right: 'up', left: 'down', suffix: 'Raising' },
  { items: CARRIED, right: 'carry', left: 'carry', suffix: '' },
  { items: WIDE, right: 'grip', left: 'grip', suffix: '' },
  { items: SIPPED, right: 'sip', left: 'sip', suffix: '' },
];

/** When an arm is in a state: `when` is a condition on the picked variants. */
export function usesOf(side, state) {
  const arms = Object.keys(ARMS).filter((name) => ARMS[name]?.[side] === state);
  return [
    ...(arms.length ? [{ suffix: '', when: { arms } }] : []),
    ...HOLDING.filter((holding) => holding[side] === state)
      .map(({ items, suffix }) => ({ suffix, when: { arms: ['holding'], item: items } })),
  ];
}

const cheering = (children) =>
  animated('cheer', 0.9, { translateY: [[0, 0], [50, -4]] }, children);

const wave = (distance, children) => {
  const positions = [[0, 0], [10, distance], [20, 0], [30, distance], [40, 0]];
  return animated('wave', 3, { translateX: positions }, children);
};

/** From the shoulder sideways to the elbow. */
function upperArm(side) {
  const { down, up } = SIDES[side];
  const [from, to] = side === 'right' ? [up, 39.5] : [down, up + SIZE];
  return armBox(from, ELBOW, to - from, SIZE);
}
/** Stripes run around the arm, so they turn with it at the elbow. */
const upperArmStripes = (side) =>
  stripes((side === 'right' ? [24.5, 29.5, 34.5] : [84.5, 89.5, 94.5])
    .map((x) => [x, ELBOW, 2.5, SIZE]));

const forearm = (side, wrist) => armBox(SIDES[side].up, wrist, SIZE, ELBOW - wrist);
const forearmStripes = (side, wrist) =>
  stripes([2.5, 7.5].map((y) => [SIDES[side].up, wrist + y, SIZE, 2.5]));
const hand = (side, wrist) => armBox(SIDES[side].up, wrist - SIZE, SIZE, SIZE);

/** The waving forearm leans outwards in steps. */
const WAVE_X = SIDES.right.up;

/** In front of the chest: sleeves come from both sides, hands meet the item. */
const FRONT = 95;
const HAND = 5.5;
/** Outer edges of the hands, where the sleeves end. */
const NARROW = { right: 44.5, left: 65.5 };
const EDGES = { right: 37, left: 72 };
const reaching = (side, grip = NARROW) =>
  side === 'right'
    ? armBox(29.5, FRONT, grip.right - 29.5, SIZE)
    : armBox(grip.left, FRONT, 84.5 - grip.left, SIZE);
const reachingStripes = (side) =>
  stripes((side === 'right' ? [32, 37] : [74, 79]).map((x) => [x, FRONT, 2.5, SIZE]));
const grippingStripes = (side) => stripes([[side === 'right' ? 32 : 77, FRONT, 2.5, SIZE]]);
/** Flat, so that it does not hide the item. */
const reachingHand = (side, grip = NARROW) =>
  armBox(side === 'right' ? grip.right : grip.left - HAND, FRONT, HAND, SIZE, 1.25);

/** Elbow pointing outwards, hand on the hip. */
const HIPS = { right: 24, left: 88 };
function hipsSleeve(side) {
  const x = HIPS[side];
  const outer = armBox(x, 86, SIZE, 20);
  return side === 'right'
    ? [...outer, ...armBox(x + SIZE, 86, 8, 6.5)]
    : [...armBox(79.5, 86, x - 79.5, 6.5), ...outer];
}
const hipsHand = (side) =>
  side === 'right' ? armBox(HIPS.right + SIZE, 99, 8, 7) : armBox(79.5, 99, HIPS.left - 79.5, 7);

/**
 * How every state is drawn. `shoulder` and `shoulderStripes` are in the
 * outfit's layer, `hip` is a hand in it, the rest is in front of the head.
 * `down` is missing, as it is the artwork of the original outfit.
 */
export const STATES = {
  up: {
    shoulder: upperArm,
    shoulderStripes: upperArmStripes,
    sleeve: (side) => forearm(side, WRIST),
    stripes: (side) => forearmStripes(side, WRIST),
    hand: (side) => hand(side, WRIST),
  },
  wave: {
    shoulder: upperArm,
    shoulderStripes: upperArmStripes,
    sleeve: () => [
      ...armBox(WAVE_X, 79, SIZE, ELBOW - 79),
      wave(2.5, armBox(WAVE_X - 2.5, WRIST, SIZE, 79 - WRIST)),
    ],
    stripes: () => [
      ...stripes([[WAVE_X, 81, SIZE, 2.5]]),
      wave(2.5, stripes([[WAVE_X - 2.5, 74, SIZE, 2.5]])),
    ],
    hand: () => [wave(5, armBox(WAVE_X - 5, WRIST - SIZE, SIZE, SIZE))],
  },
  cheer: {
    shoulder: (side) => [cheering(upperArm(side))],
    shoulderStripes: (side) => [cheering(upperArmStripes(side))],
    sleeve: (side) => [cheering(forearm(side, CHEER_WRIST))],
    stripes: (side) => [cheering(forearmStripes(side, CHEER_WRIST))],
    hand: (side) => [cheering(hand(side, CHEER_WRIST))],
  },
  hips: {
    shoulder: hipsSleeve,
    shoulderStripes: (side) =>
      stripes([88.5, 93.5, 98.5].map((y) => [HIPS[side], y, SIZE, 2.5])),
    hip: hipsHand,
  },
  carry: {
    shoulder: (side) => armBox(SIDES[side].down, 85.7, SIZE, 15),
    sleeve: (side) => reaching(side),
    stripes: reachingStripes,
    hand: (side) => reachingHand(side),
  },
  grip: {
    shoulder: (side) => armBox(SIDES[side].down, 85.7, SIZE, 15),
    sleeve: (side) => reaching(side, EDGES),
    stripes: grippingStripes,
    hand: (side) => reachingHand(side, EDGES),
  },
  sip: {
    shoulder: (side) => armBox(SIDES[side].down, 85.7, SIZE, 15),
    sleeve: (side) => [sipping(reaching(side))],
    stripes: (side) => [sipping(reachingStripes(side))],
    hand: (side) => [sipping(reachingHand(side))],
  },
};
