import { box, flat, onSide, onTop, FUR, PALE, SHADE } from './voxel.js';

const INK = '#26190f';
const PINK = '#ffb3c1';
const NOSE_PINK = '#e8839a';
const CREAM = '#fbf3e6';
const CHARCOAL = '#4b4852';
const HORN = '#e9d8b4';

/** The face is symmetric around this x. */
const CENTER = 59;
/** Upright ears stand here: the back of a bare head, the front edge of hair. */
const EAR_BASE = 25.5;
const EAR_LEFT = 41.5;
const EAR_RIGHT = 82.5;

/** Tiers of [width, height, color], stacked upwards from the ear base. */
function stack(cx, tiers, depth = 2.5) {
  let y = EAR_BASE;
  return tiers.flatMap(([w, h, color = FUR]) => {
    y -= h;
    return box(cx - w / 2, y, w, h, depth, color);
  });
}

/** A pair of upright ears; `inner` lists [width, height] tiers of the inside. */
function ears(tiers, inner = [], innerColor = PINK, depth) {
  return [EAR_LEFT, EAR_RIGHT].flatMap((cx) => {
    let y = EAR_BASE;
    const rects = inner.map(([w, h]) => [cx - w / 2, (y -= h), w, h]);
    return [
      ...stack(cx, tiers, depth),
      ...(rects.length ? flat(rects, innerColor) : []),
    ];
  });
}

/** Ears attached to the sides of the head, `w` wide and `h` tall. */
function sideEars(w, h, y, { color = FUR, inner, inset = 2.5, right = 2.5 } = {}) {
  const lx = 30 - w;
  const rx = 89;
  const inside = (x) => [x + inset, y + inset, w - 2 * inset, h - 2 * inset];
  return [
    ...box(lx, y, w, h, 2.5, color),
    ...box(rx, y, w, h, right, color),
    ...(inner ? flat([inside(lx), inside(rx)], inner) : []),
  ];
}

/**
 * A muzzle standing out from the face by `depth`. The mouth moves with it.
 * `top` is where it starts, right below the eyes unless stated otherwise.
 */
function muzzle({ w = 30, depth = 4, top = 64, color = PALE, nose }) {
  const x = CENTER - w / 2 - depth;
  const y = top + depth * 0.8;
  const h = 87 - y;
  return {
    elements: [
      ...flat([[x + depth, 86.5 - 2.5, w, 2.5]], '#000000', 0.12),
      ...box(x, y, w, h, depth, color),
      ...nose(CENTER - depth, y),
    ],
    mouth: [-depth, 0.8],
  };
}

const boxNose =
  (w = 10, h = 5, color = INK) =>
  (cx, y) =>
    box(cx - w / 2 - 1, y + 0.3, w, h, 1.5, color);

const whiskers = flat(
  [
    [31.5, 72.5, 7.5, 1.25], [31.5, 77.5, 7.5, 1.25],
    [77.5, 72.5, 7.5, 1.25], [77.5, 77.5, 7.5, 1.25],
  ],
  INK,
  0.35,
);

const roundEars = (color, inner) =>
  ears([[15, 7.5, color], [10, 2.5, color]], inner ? [[7.5, 5]] : [], inner);

const stripes = (color) => [
  ...flat(
    [
      [56.5, 31.5, 5, 10], [46.5, 31.5, 5, 5], [66.5, 31.5, 5, 5],
      [29, 54, 5, 2.5], [29, 69, 7.5, 2.5], [29, 79, 5, 2.5],
      [84, 54, 5, 2.5], [81.5, 69, 7.5, 2.5], [84, 79, 5, 2.5],
    ],
    color,
  ),
  ...onTop(56.5, 5, 0, 10, color),
  ...onTop(46.5, 5, 0, 5, color),
  ...onTop(66.5, 5, 0, 5, color),
  ...onSide(0, 5, 54, 2.5, color),
  ...onSide(0, 7.5, 69, 2.5, color),
  ...onSide(0, 5, 79, 2.5, color),
];

/** Long thin tail that leaves the body to the right and points up. */
const thinTail = (color, top = 80, tip = color) => [
  ...box(86, 101, 22.5, 5, 2.5, color),
  ...box(103.5, top + 7.5, 5, 13.5, 2.5, color),
  ...box(103.5, top, 5, 7.5, 2.5, tip),
];

/** Joins a short tail to the body. Only visible when a raised arm bares it. */
const tailBase = (y, h, color) => box(84, y, 7, h, 2, color);

const pomTail = (size, color) => [
  ...tailBase(100, 5, color),
  ...box(90, 99, size, size, 5, color),
];

/**
 * Every animal supplies, all optional except `fur` and `muzzle`:
 *
 * - fur:      palette of the `<animal>` color
 * - behind:   drawn before the body (tail) and moved by the `wag` animation
 * - mane:     drawn between body and head
 * - markings: drawn on the bare head, below eyes and mouth
 * - muzzle:   elements plus how far the mouth moves with them
 * - ears:     drawn last, so that they stick out of hair and hats
 */
export const animals = {
  bear: {
    fur: ['#8a5a3b', '#6f4a35', '#b98252', '#d9b382', '#ece6da'],
    behind: pomTail(7.5),
    muzzle: muzzle({ nose: boxNose() }),
    ears: roundEars(FUR, SHADE),
  },

  cat: {
    fur: ['#e59a4e', '#8f8f9c', '#5d5a66', '#efe3d0', '#b98a5e', '#c9c6cc'],
    behind: thinTail(FUR, 78, PALE),
    markings: [
      ...flat([[51.5, 31.5, 2.5, 7.5], [57.75, 31.5, 2.5, 10], [64, 31.5, 2.5, 7.5]], SHADE),
      ...whiskers,
    ],
    muzzle: muzzle({ depth: 2.5, nose: boxNose(5, 3.5, NOSE_PINK) }),
    ears: ears([[15, 5], [10, 5], [5, 5]], [[10, 5], [5, 3.5]]),
  },

  cow: {
    fur: ['#f2ede4', '#e3d3bd', '#c98f63'],
    behind: [
      ...box(86, 90, 17.5, 5, 2.5),
      ...box(98.5, 95, 5, 12.5, 2.5),
      ...box(97.25, 105, 7.5, 7.5, 2.5, '#5a4238'),
    ],
    markings: [
      ...flat([[66.5, 31.5, 22.5, 30], [71.5, 61.5, 17.5, 5], [29, 71.5, 7.5, 15]], '#6b5248'),
      ...onTop(66.5, 22.5, 0, 7.5, '#6b5248'),
      ...onSide(0, 5, 31.5, 25, '#6b5248'),
    ],
    muzzle: muzzle({
      w: 37.5,
      color: '#f3b9b4',
      nose: (cx, y) => flat([[cx - 10, y + 2, 5, 2.5], [cx + 5, y + 2, 5, 2.5]], '#a8605f'),
    }),
    ears: [
      ...sideEars(12.5, 7.5, 40, { inner: PINK }),
      ...ears([[7.5, 5, HORN], [5, 5, HORN]]),
    ],
  },

  deer: {
    fur: ['#b9794a', '#a0653d', '#cf9a66', '#8c6248'],
    behind: [...tailBase(96, 5), ...box(90, 95, 7.5, 7.5, 4), ...box(90, 102.5, 7.5, 5, 4, CREAM)],
    markings: [
      ...flat(
        [[49, 36.5, 2.5, 2.5], [57.75, 34, 2.5, 2.5], [66.5, 36.5, 2.5, 2.5], [53.5, 41.5, 2.5, 2.5], [62, 41.5, 2.5, 2.5]],
        CREAM,
      ),
    ],
    muzzle: muzzle({ depth: 5, nose: boxNose(7.5, 5) }),
    ears: [
      ...sideEars(13.5, 8.5, 37.5, { inner: CREAM }),
      // Antlers: a stem, a branch pointing outwards and one pointing up.
      ...box(41.5, 9.5, 4, 16, 2, HORN),
      ...box(31.5, 13, 10, 4, 2, HORN),
      ...box(31.5, 5, 4, 8, 2, HORN),
      ...box(78.5, 9.5, 4, 16, 2, HORN),
      ...box(82.5, 13, 10, 4, 2, HORN),
      ...box(88.5, 5, 4, 8, 2, HORN),
    ],
  },

  dog: {
    fur: ['#d9a866', '#a8703f', '#f0e2c8', '#7d5a45', '#9a98a0'],
    behind: [...box(86, 96, 17.5, 6, 3), ...box(97.5, 84, 6, 12, 3)],
    markings: [
      ...flat([[36.5, 41.5, 15, 25], [31.5, 46.5, 5, 15]], SHADE),
      ...flat([[56.5, 31.5, 5, 32.5]], PALE),
      ...onTop(56.5, 5, 0, 10, PALE),
    ],
    muzzle: muzzle({ depth: 5, nose: boxNose(12.5, 6) }),
    ears: [
      ...box(20, 32, 10, 25, 2.5, SHADE),
      ...box(22.5, 57, 7.5, 2.5, 2.5, SHADE),
      ...box(89, 32, 10, 25, 5, SHADE),
      ...box(89, 57, 7.5, 2.5, 5, SHADE),
    ],
  },

  fox: {
    fur: ['#e8762d', '#d4602a', '#f0954a', '#9c8f8a', '#e9e4de'],
    behind: [
      ...box(86, 97, 15, 10, 5),
      ...box(96, 82, 15, 20, 5),
      ...box(98.5, 73, 10, 9, 5, CREAM),
    ],
    markings: [
      ...flat([[29, 66.5, 15, 20], [74, 66.5, 15, 20], [34, 64, 7.5, 2.5], [76.5, 64, 7.5, 2.5]], CREAM),
      ...onSide(0, 5, 66.5, 20, CREAM),
    ],
    muzzle: muzzle({
      w: 27.5,
      depth: 6.5,
      color: CREAM,
      nose: (cx, y) => [
        ...flat([[cx - 6.25, y, 12.5, 2.5]], FUR),
        ...boxNose(7.5, 5)(cx, y),
      ],
    }),
    ears: ears([[15, 7.5], [10, 5], [5, 5, CHARCOAL]], [[10, 5], [5, 5]], CREAM),
  },

  koala: {
    fur: ['#9aa0ab', '#83868f', '#b4b2b8', '#a39a94'],
    muzzle: {
      elements: [
        ...flat([[46.5, 71.5, 25, 15]], PALE),
        ...box(52, 60.5, 11, 13, 3, CHARCOAL),
      ],
      mouth: [0, 1],
    },
    ears: [
      ...sideEars(17.5, 17.5, 32, { inner: PINK, inset: 5 }),
      ...flat([[15, 47, 10, 5], [94, 47, 10, 5]], CREAM),
    ],
  },

  lion: {
    fur: ['#e0a650', '#d18f3f', '#ecc27c', '#f0e6d2'],
    behind: [
      ...box(86, 101, 22.5, 5, 2.5),
      ...box(103.5, 87.5, 5, 13.5, 2.5),
      ...box(101, 78, 10, 10, 4, '#8f4f27'),
    ],
    mane: [
      ...box(24, 21.5, 80, 65, 3, '#8f4f27'),
      ...box(21.5, 29, 85, 50, 3, '#8f4f27'),
      ...box(29, 84, 67.5, 6, 3, '#7b4220'),
    ],
    // The mane sits halfway back, so only the front half of the head shows.
    headDepth: 4,
    markings: whiskers,
    muzzle: muzzle({ depth: 3.5, nose: boxNose(10, 5, '#8a4a45') }),
    ears: roundEars(FUR, SHADE),
  },

  monkey: {
    fur: ['#7a5238', '#5f463a', '#a06a42', '#8d8078'],
    behind: [
      ...box(86, 101, 25, 5, 2.5),
      ...box(106, 81, 5, 20, 2.5),
      ...box(101, 76, 10, 5, 2.5),
    ],
    markings: flat(
      [[34, 46.5, 22.5, 40], [61.5, 46.5, 22.5, 40], [56.5, 51.5, 5, 35], [39, 44, 12.5, 2.5], [66.5, 44, 12.5, 2.5]],
      '#efc9a0',
    ),
    muzzle: muzzle({
      w: 35,
      depth: 3,
      color: '#efc9a0',
      nose: (cx, y) => flat([[cx - 5, y + 2, 2.5, 2.5], [cx + 2.5, y + 2, 2.5, 2.5]], '#7d5238'),
    }),
    ears: sideEars(12.5, 15, 45, { inner: '#efc9a0' }),
  },

  mouse: {
    fur: ['#a3a3ae', '#c4bfc4', '#b08a6c', '#efeae4', '#7f7a84'],
    behind: thinTail('#f0a6b0', 84),
    markings: whiskers,
    muzzle: muzzle({ w: 27.5, depth: 4.5, nose: boxNose(5, 5, NOSE_PINK) }),
    ears: ears([[15, 2.5], [22.5, 12.5], [17.5, 2.5]], [[12.5, 2.5], [15, 10]]),
  },

  panda: {
    fur: ['#f4f1ec', '#e8e1d6'],
    behind: pomTail(7.5, CHARCOAL),
    markings: flat(
      [
        [34, 49, 17.5, 17.5], [36.5, 46.5, 12.5, 2.5], [31.5, 56.5, 2.5, 10],
        [66.5, 49, 17.5, 17.5], [69, 46.5, 12.5, 2.5], [84, 56.5, 2.5, 10],
      ],
      '#6a6772',
    ),
    muzzle: muzzle({ depth: 3, nose: boxNose() }),
    ears: roundEars(CHARCOAL),
  },

  pig: {
    fur: ['#f4a9b4', '#eb95a3', '#f7c4c4', '#d9a48f'],
    behind: [
      ...tailBase(100, 3.5),
      ...box(90, 100, 7.5, 3.5, 2),
      ...box(97.5, 95, 3.5, 8.5, 2),
      ...box(97.5, 91.5, 8.5, 3.5, 2),
    ],
    muzzle: {
      elements: [
        ...flat([[49, 73, 20, 1.5]], '#000000', 0.14),
        ...box(44, 64.5, 20, 9.5, 5, { fur: true, tint: '#d6455d', opacity: 0.2 }),
        ...flat([[48, 67, 3.5, 4.5], [56.5, 67, 3.5, 4.5]], '#9c4a5a'),
      ],
      mouth: [0, 2],
    },
    ears: [EAR_LEFT, EAR_RIGHT].flatMap((cx) => [
      ...stack(cx, [[15, 10]]),
      ...box(cx - 6.25, 20, 12.5, 7.5, 2, { fur: true, tint: '#d6455d', opacity: 0.2 }),
      ...box(cx - 3.75, 27.5, 7.5, 3.5, 2, { fur: true, tint: '#d6455d', opacity: 0.2 }),
    ]),
  },

  rabbit: {
    fur: ['#efe9e0', '#b99a7c', '#a9a6ae', '#d8b48c', '#7a6458'],
    behind: pomTail(10, CREAM),
    markings: whiskers,
    muzzle: muzzle({ w: 27.5, depth: 2.5, nose: boxNose(5, 3.5, NOSE_PINK) }),
    ears: ears([[10, 20], [7.5, 2.5]], [[5, 17.5]]),
  },

  raccoon: {
    fur: ['#94939c', '#a89c92', '#7f8794', '#b9aea4'],
    behind: [
      ...box(86, 98, 15, 9, 5),
      ...box(96, 96, 14, 7, 5, CHARCOAL),
      ...box(96, 89, 14, 7, 5),
      ...box(96, 82, 14, 7, 5, CHARCOAL),
      ...box(98, 76, 10, 6, 5),
    ],
    markings: [
      ...flat([[31.5, 44, 20, 5], [66.5, 44, 20, 5], [29, 64, 60, 5]], CREAM),
      ...flat([[29, 49, 24, 15], [65, 49, 24, 15], [31.5, 64, 15, 2.5], [71.5, 64, 15, 2.5]], '#64616c'),
      ...onSide(0, 5, 49, 15, '#64616c'),
    ],
    muzzle: muzzle({ depth: 5, color: CREAM, nose: boxNose(7.5, 5) }),
    ears: ears([[15, 7.5], [10, 5, CREAM]], [[10, 5]], CHARCOAL),
  },

  tiger: {
    fur: ['#f08a2c', '#e57a22', '#f3a552', '#efebe4'],
    behind: [
      ...box(86, 101, 22.5, 5, 2.5),
      ...box(103.5, 96, 5, 5, 2.5, CHARCOAL),
      ...box(103.5, 91, 5, 5, 2.5),
      ...box(103.5, 86, 5, 5, 2.5, CHARCOAL),
      ...box(103.5, 81, 5, 5, 2.5),
      ...box(103.5, 76, 5, 5, 2.5, CHARCOAL),
    ],
    markings: stripes(CHARCOAL),
    muzzle: muzzle({ depth: 3.5, color: CREAM, nose: boxNose(7.5, 5, NOSE_PINK) }),
    ears: roundEars(FUR, CREAM),
  },

  wolf: {
    fur: ['#8b909c', '#6f7480', '#a59a90', '#d9d8da', '#5f6069'],
    behind: [
      ...box(98.5, 107, 10, 5, 5, PALE),
      ...box(86, 92, 12.5, 10, 5),
      ...box(96, 92, 15, 15, 5),
    ],
    markings: [
      ...flat([[29, 71.5, 15, 15], [74, 71.5, 15, 15], [34, 69, 10, 2.5], [74, 69, 10, 2.5], [39, 41.5, 10, 5], [69, 41.5, 10, 5]], PALE),
      ...flat([[54, 31.5, 10, 7.5], [56.5, 39, 5, 12.5]], SHADE),
      ...onTop(54, 10, 0, 10, SHADE),
      ...onSide(0, 5, 71.5, 15, PALE),
    ],
    muzzle: muzzle({ depth: 6.5, nose: boxNose(10, 5) }),
    ears: ears([[15, 7.5], [10, 5], [5, 5]], [[10, 5], [5, 5]], SHADE),
  },
};
