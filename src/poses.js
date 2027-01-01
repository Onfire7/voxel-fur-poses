/**
 * Poses for DiceBear styles that share the body of Voxel Art.
 *
 * `withPoses` takes a finished definition and adds the components `pose` (the
 * body), `arms`, `item` and `chair`. It relies on nothing but the body, so it
 * works on Voxel Art itself as well.
 *
 * Poses have to reach into the outfit, which draws torso and arms, but DiceBear
 * picks every variant independently. So everything that depends on a pick is a
 * part of its own, all parts are referenced, and every variant hides the parts
 * that do not go with it. A part is drawn if none of the picks hides it.
 */
import { ARMS, SIDES, STATES, usesOf } from './arms.js';
import { animated, armBox, colored, filled, translated } from './draw.js';
import { ITEMS, ITEM_COLORS } from './items.js';
import { box, component, group } from './voxel.js';

/** The first pose is the default. */
const POSES = ['standing', 'sitting', 'chair', 'lying'];
const SEATED = ['sitting', 'chair'];
const UPRIGHT = POSES.filter((pose) => pose !== 'lying');

const TORSO = { x: 39.5, bottom: 108.6 };
/** How far the body sinks when sitting on the floor. */
const SIT = 6.5;
/** Lying, the chin is on the floor and the body stretches out behind the head. */
const LIE = { x: -8, y: 32.5, floor: 86.5, hips: 32 };
/** Where the tail goes from where it is when standing, relative to the head. */
const LYING_TAIL = [17, -52.5];

const shadow = (d) => ({
  name: 'path',
  type: 'element',
  attributes: { d, fill: '#000000', 'fill-opacity': '.08' },
});

/* Sitting: everything is placed by its distance in front of the torso. */

const ahead = (floor) => (x, w, h, depth, distance, lift = 0) =>
  box(x - distance, floor + distance * 0.8 - lift - h, w, h, depth);

/** Legs stretched out towards the viewer, soles in front. */
const sittingLegs = () => {
  const at = ahead(TORSO.bottom);
  return [42, 62].flatMap((x) => [
    colored('pants', at(x, 15, 10, 8, 8)),
    colored('shoes', at(x - 0.5, 16, 12.5, 5, 13)),
  ]);
};

/** Where the feet are when standing, so the avatar fits on other seats too. */
const CHAIR_FLOOR = 118.8;
const SEAT = CHAIR_FLOOR - TORSO.bottom;

const chairLegs = () => {
  const at = ahead(CHAIR_FLOOR);
  return [42, 62].flatMap((x) => [
    // The shins stand on the shoes, so they are drawn over them.
    colored('shoes', at(x - 0.5, 16, 5, 8, 9.5)),
    colored('pants', at(x, 15, SEAT - 5, 6, 8, 5)),
    colored('pants', at(x, 15, 9, 8, 8, SEAT)),
  ]);
};

function chairs() {
  const at = ahead(CHAIR_FLOOR);
  const legs = (distance) => [35, 82].flatMap((x) => at(x, 3, SEAT - 3, 3, distance));
  const seat = at(35, 50, 3, 13, 2, SEAT - 3);
  return {
    wooden: [
      colored('chair', [...at(35, 50, 32, 2, -9, SEAT), ...legs(-8), ...legs(2), ...seat]),
    ],
    stool: [colored('chair', [...at(39, 42, SEAT - 3, 10, 0), ...seat])],
  };
}

/** Hips that stay where they are when the body moves up in an animation. */
const hips = (bottom) => colored('pants', box(40.5, bottom - 5.5, 38.5, 5, 6));

/** The skirt of the dress, lying on the lap. */
const lapSkirt = () =>
  [colored('jacket', box(32.5, TORSO.bottom + 5.6 - 11.5, 42, 11.5, 7))];

/* Lying: everything is placed by its distance behind the face. */

const behind = (draw, x, w, h, from, depth) =>
  draw(x + from, LIE.floor - from * 0.8 - h, w, h, depth);

/** Stripes around a lying box, on the faces that can be seen from behind. */
function lyingStripes(x, w, h, distances) {
  const at = (px, lift, distance) =>
    `${px + distance} ${Math.round((LIE.floor - distance * 0.8 - lift) * 100) / 100}`;
  const d = distances.map((from) => {
    const to = from + 2.5;
    return `M${[
      at(x, h, from), at(x + w, h, from), at(x + w, 0, from),
      at(x + w, 0, to), at(x + w, h, to), at(x, h, to),
    ].join('L')}z`;
  }).join('');
  return [{ name: 'path', type: 'element', attributes: { d, fill: '#ffffff', 'fill-opacity': '.4' } }];
}

/** Arms reach forward along the head, hands in front of the face. */
const LYING_ARM = { right: 20.5, left: 90 };
const lyingSleeve = (side) => behind(armBox, LYING_ARM[side], 7.5, 7.5, -2, 16);
const lyingHand = (side) => behind(armBox, LYING_ARM[side], 7.5, 7.5, -8, 6);
/** Longer for coats. */
const lyingTorso = (depth) => behind(box, TORSO.x, 40, 12, LIE.hips - 24, depth);

const lyingLegs = () =>
  [42, 62].flatMap((x) => [
    colored('shoes', behind(box, x - 0.5, 16, 13, LIE.hips + 12, 5)),
    colored('pants', behind(box, x, 15, 10, LIE.hips, 12)),
  ]);

/** Hair that is longer than the head ends at the floor. */
const cutAtFloor = (children) => [
  {
    name: 'defs',
    type: 'element',
    children: [
      {
        name: 'clipPath',
        type: 'element',
        attributes: { id: 'pose-floor' },
        children: [
          { name: 'path', type: 'element', attributes: { d: 'M-20-60H150V40L92 86.5H-20z' } },
        ],
      },
    ],
  },
  group(children, { attributes: { 'clip-path': 'url(#pose-floor)' } }),
];

const changed = (what) => new Error(`The style this is based on has changed: ${what}`);
const starts = (...starts) => (element) =>
  starts.some((start) => element.attributes?.d?.startsWith(start));
const capitalize = (name) => name[0].toUpperCase() + name.slice(1);

/**
 * Collects parts. `when` lists the variants a part goes with, by component; a
 * component that is not listed does not matter.
 */
function createParts() {
  const parts = {};
  return {
    add(name, elements, when) {
      // Outfits that share a part have to agree on how it looks.
      if (parts[name] && JSON.stringify(parts[name].elements) !== JSON.stringify(elements)) {
        throw changed(`outfits draw ${name} differently`);
      }
      parts[name] = { elements, when };
      return component(name);
    },
    hiddenBy: (owner, variant) =>
      Object.keys(parts).filter((name) =>
        parts[name].when[owner] && !parts[name].when[owner].includes(variant)),
    components: (size) =>
      Object.fromEntries(Object.entries(parts).map(([name, { elements }]) => [
        name,
        { ...size, variants: { default: { elements } } },
      ])),
  };
}

/**
 * Adds one part per use of every state that `draw` returns elements for.
 * DiceBear limits what a variant can hide to 64 components, so parts only
 * mention what their parents do not take care of.
 */
const addStates = (add, side, name, draw) =>
  Object.keys(STATES).flatMap((state) => {
    const elements = draw(STATES[state], `${side}${capitalize(state)}${name}`);
    return elements
      ? usesOf(side, state).map(({ suffix, when }) =>
          add(`${side}${capitalize(state)}${name}${suffix}`, elements, when))
      : [];
  });

/** The striped outfits, and the stripes on their lowered arms by side. */
function findStripes(outfit) {
  const on = (side) => starts(`M${SIDES[side].down} 98.2`);
  const striped = Object.entries(outfit.variants)
    .filter(([, { elements }]) => elements.some(on('left')));
  if (!striped.length) throw changed('no striped outfit');
  return {
    outfits: striped.map(([name]) => name),
    down: Object.fromEntries(Object.keys(SIDES).map((side) =>
      [side, striped[0][1].elements.filter(on(side))])),
  };
}

/**
 * Takes the lowered arm out of an outfit and puts the shoulders of all arms in
 * its place. Returns the looks of the arm that the front layer needs.
 */
function splitArm(add, elements, side, striped) {
  const x = SIDES[side].down;
  const take = (start, count) => {
    const at = elements.findIndex(starts(start));
    return at < 0 ? undefined : { at, old: elements.splice(at, count) };
  };
  const down = (name, old) =>
    usesOf(side, 'down').map(({ suffix, when }) => add(`${side}${name}${suffix}`, old, when));
  const shoulders = addStates(add, side, 'Shoulder', ({ shoulder, shoulderStripes }, name) => [
    ...shoulder(side),
    add(`${name}Stripes`, shoulderStripes?.(side) ?? striped.down[side], { outfit: striped.outfits }),
  ]);

  const hand = take(`M${x} 100.7`, 4);
  // Box, shade, top and side.
  const sleeve = take(`M${x} 85.7`, 4);
  if (!sleeve) throw changed(`no ${side} arm in an outfit`);
  const { fill, ...shape } = sleeve.old[0].attributes;
  // Without a sleeve, arm and hand are one piece.
  const handFill = hand ? hand.old[0].attributes.fill : fill;
  take(`M${x} 98.2`, 1);

  const plain = [
    { ...sleeve.old[0], attributes: shape },
    ...sleeve.old.slice(1),
    ...(hand
      ? [add(`${side}SleeveStripes`, striped.down[side], { outfit: striped.outfits })]
      : []),
  ];
  const hips = filled(handFill, addStates(add, side, 'Hand', ({ hip }) => hip?.(side)));
  const arm = [
    // Whatever is further right is closer to the viewer.
    ...(side === 'left' ? [hips] : []),
    filled(fill, [...down(hand ? 'Sleeve' : 'BareArm', plain), ...shoulders]),
    ...(side === 'right' ? [hips] : []),
  ];
  elements.splice(sleeve.at, 0, ...arm);
  if (hand) elements.splice(hand.at, 0, ...down('Hand', hand.old));
  return { name: hand ? capitalize(fill.name ?? 'light') : 'Bare', fill, handFill };
}

/** Moves the matching elements into a part and returns what was there. */
function splitHem(add, elements, test, name) {
  const at = elements.findIndex(test);
  if (at < 0) throw changed(`no ${name}`);
  const hem = elements.filter(test);
  const rest = elements.filter((element) => !test(element));
  rest.splice(at, 0, add(name, hem, { pose: ['standing'] }));
  elements.splice(0, elements.length, ...rest);
  return { hem, at };
}

/**
 * Splits the outfits into parts. Returns the layer that goes in front of the
 * head: sleeves, what the hands hold, and the hands.
 */
function splitOutfits(add, outfit, standStill) {
  const lying = { pose: ['lying'] };
  const striped = findStripes(outfit);
  const stripesOn = (name, elements) => add(name, elements, { outfit: striped.outfits });
  const sleeves = new Map();
  for (const [name, variant] of Object.entries(outfit.variants)) {
    const { elements } = variant;
    const torsoFill = elements.find(starts('M39.5 83.6'))?.attributes.fill;
    if (!torsoFill) throw changed('no torso in an outfit');
    splitArm(add, elements, 'right', striped);
    const sleeve = splitArm(add, elements, 'left', striped);
    sleeves.set(sleeve.name, {
      ...sleeve,
      outfits: [...(sleeves.get(sleeve.name)?.outfits ?? []), name],
    });

    if (name === 'coat') {
      // Sitting, the coat ends at the seat.
      const { hem, at } = splitHem(add, elements,
        starts('M39.5 83.6', 'm79.5 83.6', 'M57 83.6'), 'longCoat');
      const short = hem.map((element) => ({
        ...element,
        attributes: {
          ...element.attributes,
          d: element.attributes.d.replaceAll('v30', 'v25'),
        },
      }));
      elements.splice(at, 0, add('shortCoat', short, { pose: SEATED }));
      splitHem(add, elements, starts('M42 113.6'), 'longCoatShadow');
    }
    if (name === 'dress') {
      splitHem(add, elements, starts('M37 108.6', 'm82 108.6'), 'skirt');
      splitHem(add, elements, starts('M42 116.1'), 'skirtShadow');
    }
    // Here, so that they are above the torso but below arms and items.
    elements.push(
      add('sittingLegs', [standStill(sittingLegs())], { pose: ['sitting'] }),
      add('chairLegs', [standStill(chairLegs())], { pose: ['chair'] }),
      ...(name === 'dress'
        ? [add('lapSkirt', [standStill(lapSkirt())], { pose: SEATED })]
        : []),
    );

    variant.elements = [
      add(`upright${capitalize(name)}`, elements, { pose: UPRIGHT }),
      filled(sleeve.fill, [add('lyingSleeve', lyingSleeve('right'), lying)]),
      // The torso is in front of the skirt.
      ...(name === 'dress'
        ? [add('lyingSkirt', [colored('jacket', behind(box, 37, 45, 12.5, LIE.hips, 7))], lying)]
        : []),
      filled(torsoFill, [
        name === 'coat'
          ? add('lyingCoat', lyingTorso(29), lying)
          : add('lyingTorso', [
              ...lyingTorso(24),
              stripesOn('lyingStripes', lyingStripes(TORSO.x, 40, 12, [12, 17, 22, 27])),
            ], lying),
      ]),
      filled(sleeve.fill, [add('lyingShoulder', behind(armBox, 79.5, 12, 7.5, 10, 7), lying)]),
    ];
  }

  const looks = [...sleeves.values()];
  const handFill = looks[0].handFill;
  if (looks.some((look) => JSON.stringify(look.handFill) !== JSON.stringify(handFill))) {
    throw changed('hands have different colors');
  }
  const sides = Object.keys(SIDES);
  const upright = { pose: UPRIGHT };
  const forearms = sides.flatMap((side) =>
    addStates(add, side, 'Forearm', ({ sleeve, stripes }, name) =>
      sleeve && [...sleeve(side), stripesOn(`${name}Stripes`, stripes(side))]));
  const hands = sides.flatMap((side) =>
    addStates(add, side, 'FrontHand', ({ hand }) => hand?.(side)));
  const frontSleeves = [
    add('uprightForearms', forearms, upright),
    add('lyingForearm', [
      ...lyingSleeve('left'),
      stripesOn('lyingForearmStripes', lyingStripes(LYING_ARM.left, 7.5, 7.5, [0, 5, 10])),
    ], lying),
  ];
  return [
    ...looks.map(({ name, fill, outfits }) =>
      add(`frontSleeves${name}`, [filled(fill, frontSleeves)], { outfit: outfits })),
    add('heldItem', [component('item')], { ...upright, arms: ['holding'] }),
    filled(handFill, [
      add('uprightHands', hands, upright),
      add('lyingHands', sides.flatMap(lyingHand), lying),
    ]),
  ];
}

/** Replaces elements at any depth; `replace` returns undefined to keep one. */
function rewrite(elements, replace) {
  return elements.flatMap((element) =>
    replace(element) ??
      (element.children
        ? { ...element, children: rewrite(element.children, replace) }
        : element));
}

/** Adds elements at the end of every list that refers to a component. */
function appendNextTo(name, elements, added) {
  const list = elements.map((element) =>
    element.children
      ? { ...element, children: appendNextTo(name, element.children, added) }
      : element);
  return elements.some((e) => e.type === 'component' && e.name === name)
    ? [...list, ...added]
    : list;
}

/** Plays the animations of a group backwards, so that they cancel out. */
const reversed = (animations = []) =>
  animations.map(({ tracks, ...animation }) => ({
    ...animation,
    tracks: Object.fromEntries(Object.entries(tracks).map(([track, { keyframes }]) => {
      if (!track.startsWith('translate')) throw changed(`the body has a ${track} animation`);
      return [track, { keyframes: keyframes.map((k) => ({ ...k, value: 0 - k.value })) }];
    })),
  }));

/**
 * Returns a copy of the definition with poses added. `tails` names the
 * components that are drawn behind the body and have to move to its other end
 * when lying.
 */
export function withPoses(definition, { tails = [] } = {}) {
  const posed = structuredClone(definition);
  const { canvas, components } = posed;
  const size = { width: canvas.width, height: canvas.height };
  const { add, ...parts } = createParts();

  const bodyOf = (elements) => elements.find((e) => e.name === 'g' && e.children);
  const original = bodyOf(canvas.elements);
  if (!original) throw changed('no body group on the canvas');
  // Seated, only the torso stretches, as it does when standing.
  const standStill = (children) =>
    group(children, { animations: reversed(original.animations) });
  const front = splitOutfits(add, components.outfit, standStill);

  const addParts = (element) => {
    if (starts('M32.5 86.5H40')(element)) {
      return [add('chinShadow', [element], { pose: UPRIGHT })];
    }
    if (element.type !== 'component') return undefined;
    if (element.name === 'top') {
      return [
        add('uprightTop', [element], { pose: UPRIGHT }),
        add('lyingTop', cutAtFloor([element]), { pose: ['lying'] }),
      ];
    }
    if (tails.includes(element.name)) {
      const { elements } = components[element.name].variants.default;
      return [
        add(element.name, elements, { pose: UPRIGHT }),
        add(`${element.name}Lying`, [translated(LYING_TAIL, elements)], { pose: ['lying'] }),
      ];
    }
    return undefined;
  };
  const pose = (elements) => rewrite(appendNextTo('top', elements, front), addParts);
  for (const { variants } of Object.values(components)) {
    for (const variant of Object.values(variants)) variant.elements = pose(variant.elements);
  }

  const [ground, ...figure] = pose(canvas.elements);
  const body = bodyOf(figure);
  const still = Object.keys(ARMS).filter((name) => name !== 'cheering');
  /** Everything that leaves the floor when cheering. */
  const hopping = (name, elements) => [
    add(`${name}Figure`, elements, { arms: still }),
    add(`${name}HoppingFigure`,
      [animated('hop', 0.9, { translateY: [[0, 0], [50, -2.5]] }, elements)],
      { arms: ['cheering'] }),
  ];
  const drawings = {
    standing: [ground, ...hopping('standing', figure)],
    sitting: [
      shadow('M24 126.5h46L96 105.7H50z'),
      ...hopping('sitting', [translated([0, SIT], [hips(TORSO.bottom), body])]),
    ],
    chair: [
      shadow('M30 127.5H78L103 107.5H55z'),
      component('chair'),
      ...hopping('chair', [hips(TORSO.bottom), body]),
    ],
    // Without the body's own animation, which would lift the chin off the floor.
    lying: [
      shadow('M4 126H84L107 107.6H90L124.5 80H60z'),
      translated([LIE.x, LIE.y], [...lyingLegs(), ...body.children]),
    ],
  };

  const variantsOf = (owner, drawings) =>
    Object.fromEntries(Object.entries(drawings).map(([name, elements]) => {
      const hides = parts.hiddenBy(owner, name);
      return [name, { elements, ...(hides.length ? { hides } : {}) }];
    }));
  /** Other variants are only drawn on request, so that seeds keep their avatar. */
  const onRequest = (variants) =>
    Object.fromEntries(Object.entries(variants).map(([name, variant], i) =>
      [name, { weight: i === 0 ? 1 : 0, ...variant }]));

  for (const [name, variant] of Object.entries(components.outfit.variants)) {
    variant.hides = [...(variant.hides ?? []), ...parts.hiddenBy('outfit', name)];
  }
  Object.assign(components, parts.components(size), {
    pose: { ...size, variants: onRequest(variantsOf('pose', drawings)) },
    // Draws nothing, as the arms are spread over outfit and front layer.
    arms: {
      ...size,
      variants: onRequest(variantsOf('arms',
        Object.fromEntries(Object.keys(ARMS).map((name) => [name, []])))),
    },
    item: {
      ...size,
      variants: variantsOf('item',
        Object.fromEntries(Object.entries(ITEMS).map(([name, draw]) => [name, draw()]))),
    },
    chair: { ...size, variants: variantsOf('chair', chairs()) },
  });
  posed.colors = {
    ...posed.colors,
    item: { values: ITEM_COLORS },
    chair: { values: ['#a9744f', '#80553a', '#c9a27a', '#5f6b7a', '#e9e2d6'] },
  };
  canvas.elements = [component('pose')];
  return posed;
}
