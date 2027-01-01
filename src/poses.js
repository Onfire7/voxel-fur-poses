/**
 * Poses for DiceBear styles that share the body of Voxel Art.
 *
 * `withPoses` takes a finished definition and adds the `pose` component. It
 * relies on nothing but the body, so it works on Voxel Art itself as well.
 *
 * A pose has to reach into the outfit, which draws the arms. DiceBear picks
 * every variant independently, so the arms of all poses are referenced and
 * pose and outfit hide the ones that do not apply.
 */
import { box, component, flat, group } from './voxel.js';

const TORSO = { x: 39.5, bottom: 108.6 };
/** How far the body sinks when sitting. */
const SIT = 6.5;
/** Lying, the chin is on the floor and the body stretches out behind the head. */
const LIE = { x: -8, y: 32.5, floor: 86.5, hips: 32 };
/** Where the tail goes from where it is when standing, relative to the head. */
const LYING_TAIL = [17, -52.5];
const ARM = { size: 7.5, depth: 6, elbow: 86, wrist: 71.5 };

/**
 * Sides are the avatar's own: its right hand is on the left of the image.
 * `down` is where Voxel Art draws the arm, `up` where the raised forearm goes:
 * right next to the head, which is wider than the shoulders.
 */
const SIDES = {
  right: { down: 32.5, up: 14.5 },
  left: { down: 80, up: 99.5 },
};

/** Which hands are raised in each pose. The first pose is the default. */
const POSES = {
  standing: [],
  sitting: [],
  leftHandUp: ['left'],
  rightHandUp: ['right'],
  handsUp: ['left', 'right'],
  lying: [],
};

const color = (name) => ({ type: 'color', name });
const filled = (fill, children) =>
  group(children, fill === undefined ? {} : { attributes: { fill } });

/** Arms are a bit darker than the torso, so that they stand out from it. */
function armBox(x, y, w, h, depth = ARM.depth) {
  const [base, ...faces] = box(x, y, w, h, depth);
  const shade = { ...base.attributes, fill: '#000000', 'fill-opacity': '.08' };
  return [base, { ...base, attributes: shade }, ...faces];
}

const stripe = (rects) => flat(rects, '#ffffff', 0.4);

/** From the shoulder sideways to the elbow; the head is drawn over it. */
function upperArm(side) {
  const { down, up } = SIDES[side];
  const [from, to] = side === 'right' ? [up, TORSO.x] : [down, up + ARM.size];
  return armBox(from, ARM.elbow, to - from, ARM.size);
}

/** Stripes run around the arm, so they turn with it at the elbow. */
const upperArmStripes = (side) =>
  stripe((side === 'right' ? [24.5, 29.5, 34.5] : [84.5, 89.5, 94.5])
    .map((x) => [x, ARM.elbow, 2.5, ARM.size]));

/** From the elbow up to the hand; drawn over hair and manes. */
function forearm(side, sleeveFill, handFill, striped) {
  const { up } = SIDES[side];
  return [
    filled(sleeveFill, armBox(up, ARM.wrist, ARM.size, ARM.elbow - ARM.wrist)),
    ...(striped ? stripe([[up, 74, ARM.size, 2.5], [up, 79, ARM.size, 2.5]]) : []),
    filled(handFill, armBox(up, ARM.wrist - ARM.size, ARM.size, ARM.size)),
  ];
}

/** Legs stretched out towards the viewer, soles in front. */
function sittingLegs() {
  const [thigh, foot] = [8, 5];
  const floor = TORSO.bottom + SIT;
  /** A box whose front is `distance` in front of the torso. */
  const ahead = (x, w, h, depth, distance) =>
    box(x - distance, floor + distance * 0.8 - h, w, h, depth);
  return [42, 62].flatMap((x) => [
    filled(color('pants'), ahead(x, 15, 10, thigh, thigh)),
    filled(color('shoes'), ahead(x - 0.5, 16, 12.5, foot, thigh + foot)),
  ]);
}

/** Hips that stay on the floor when the body moves up in an animation. */
const sittingHips = () =>
  filled(color('pants'), box(40.5, TORSO.bottom + SIT - 5.5, 38.5, 5, 6));

/** The skirt of the dress, lying on the lap. */
const sittingSkirt = () =>
  [filled(color('jacket'), box(32.5, TORSO.bottom + SIT + 5.6 - 11.5, 42, 11.5, 7))];

const sittingShadow = {
  name: 'path',
  type: 'element',
  attributes: {
    d: 'M24 126.5h46L96 105.7H50z',
    fill: '#000000',
    'fill-opacity': '.08',
  },
};

/** Front, for `draw(x, y, w, h, depth)`, of a box lying `from` behind the face. */
const behind = (draw, x, w, h, from, depth) =>
  draw(x + from, LIE.floor - from * 0.8 - h, w, h, depth);

/** Stripes around a lying box, on the faces that can be seen from behind. */
function lyingStripes(x, w, h, depths) {
  const at = (px, lift, depth) => `${px + depth} ${Math.round((LIE.floor - depth * 0.8 - lift) * 100) / 100}`;
  const d = depths.map((from) => {
    const to = from + 2.5;
    return `M${[
      at(x, h, from), at(x + w, h, from), at(x + w, 0, from),
      at(x + w, 0, to), at(x + w, h, to), at(x, h, to),
    ].join('L')}z`;
  }).join('');
  return { name: 'path', type: 'element', attributes: { d, fill: '#ffffff', 'fill-opacity': '.4' } };
}

/** Arms reach forward along the head, hands in front of the face. */
const LYING_ARM = { right: 20.5, left: 90, from: -2, depth: 16, hand: 6 };
const lyingSleeve = (side) =>
  behind(armBox, LYING_ARM[side], ARM.size, ARM.size, LYING_ARM.from, LYING_ARM.depth);
const lyingHand = (side) =>
  behind(armBox, LYING_ARM[side], ARM.size, ARM.size,
    LYING_ARM.from - LYING_ARM.hand, LYING_ARM.hand);
const lyingSleeveStripes = (side) => lyingStripes(LYING_ARM[side], ARM.size, ARM.size, [0, 5, 10]);

/** What is in front of head and hair: the left arm and the right hand. */
const lyingArms = (sleeveFill, handFill, striped) => [
  filled(handFill, lyingHand('right')),
  filled(sleeveFill, lyingSleeve('left')),
  ...(striped ? [lyingSleeveStripes('left')] : []),
  filled(handFill, lyingHand('left')),
];

/** Torso seen from behind the head, longer for coats. */
const lyingTorso = (depth = 24) => behind(box, TORSO.x, 40, 12, LIE.hips - 24, depth);
const lyingShoulder = () => behind(armBox, 79.5, 12, ARM.size, 10, 7);

const lyingLegs = () =>
  [42, 62].flatMap((x) => [
    filled(color('shoes'), behind(box, x - 0.5, 16, 13, LIE.hips + 12, 5)),
    filled(color('pants'), behind(box, x, 15, 10, LIE.hips, 12)),
  ]);

const lyingShadow = {
  name: 'path',
  type: 'element',
  attributes: {
    d: 'M4 126H84L107 107.6H90L124.5 80H60z',
    fill: '#000000',
    'fill-opacity': '.08',
  },
};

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

const translated = ([x, y], children) =>
  group(children, { attributes: { transform: `translate(${x} ${y})` } });

const changed = (what) => new Error(`The style this is based on has changed: ${what}`);
const starts = (...starts) => (element) =>
  starts.some((start) => element.attributes?.d?.startsWith(start));

/**
 * Splits the outfits into parts that poses can exchange. Returns the parts by
 * name, each with its elements and a test for the poses that show it, and the
 * names of the forearms, which do not belong to the outfit's layer.
 */
function splitOutfits(outfit) {
  const parts = {};
  const part = (name, elements, shownIn) => {
    // Outfits that share a part have to agree on how it looks.
    if (parts[name] && JSON.stringify(parts[name].elements) !== JSON.stringify(elements)) {
      throw changed(`outfits draw ${name} differently`);
    }
    parts[name] = { elements, shownIn };
    return component(name);
  };
  const forearms = new Set();

  /** Replaces the lowered arm and returns how its sleeve looks. */
  const splitArm = (elements, side) => {
    const x = SIDES[side].down;
    const up = (pose) => POSES[pose].includes(side);
    const down = (pose) => !up(pose);
    /** Replaces a box of four elements: base, shade, top and side. */
    const replace = (d, count, build) => {
      const at = elements.findIndex(starts(d));
      if (at < 0) return undefined;
      const old = elements.slice(at, at + count);
      elements.splice(at, count, ...build(old));
      return old[0].attributes.fill;
    };
    const addForearm = (kind, ...look) => {
      const name = `${side}Forearm${kind}`;
      part(name, forearm(side, ...look), up);
      part(`lyingArms${kind}`, lyingArms(...look), (pose) => pose === 'lying');
      forearms.add(name).add(`lyingArms${kind}`);
      return { kind, fill: look[0], striped: look[2] };
    };
    const raised = () => part(`${side}UpperArm`, upperArm(side), up);

    if (!elements.some(starts(`M${x} 100.7`))) {
      if (!elements.some(starts(`M${x} 85.7`))) throw changed(`no ${side} arm in an outfit`);
      const fill = replace(`M${x} 85.7`, 4, (arm) => [
        part(`${side}BareArm`, arm, down),
        filled(arm[0].attributes.fill, [raised()]),
      ]);
      return addForearm('Bare', fill, fill, false);
    }

    const handFill = replace(`M${x} 100.7`, 4, (hand) => [part(`${side}Hand`, hand, down)]);
    const striped = elements.some(starts(`M${x} 98.2`));
    if (striped) {
      replace(`M${x} 98.2`, 1, (stripes) => [
        part(`${side}SleeveStripes`, stripes, down),
        part(`${side}UpperArmStripes`, upperArmStripes(side), up),
      ]);
    }
    // Sleeves get their color from the outfit, so that outfits can share them.
    const fill = replace(`M${x} 85.7`, 4, ([base, ...rest]) => {
      const { fill, ...shape } = base.attributes;
      const sleeve = [{ ...base, attributes: shape }, ...rest];
      return [filled(fill, [part(`${side}Sleeve`, sleeve, down), raised()])];
    });
    if (fill === undefined) throw changed(`no ${side} sleeve in an outfit`);
    const name = fill.name ?? 'light';
    const kind = name[0].toUpperCase() + name.slice(1) + (striped ? 'Striped' : '');
    return addForearm(kind, fill, handFill, striped);
  };

  const sitting = (pose) => pose === 'sitting';
  const lying = (pose) => pose === 'lying';
  const upright = (pose) => !lying(pose);
  /** Moves the matching elements into a part for upright poses. */
  const splitHem = (elements, test, name) => {
    const hem = elements.filter(test);
    if (!hem.length) throw changed(`no ${name}`);
    const at = elements.findIndex(test);
    const rest = elements.filter((element) => !test(element));
    rest.splice(at, 0, part(name, hem, (pose) => !sitting(pose)));
    elements.splice(0, elements.length, ...rest);
    return { hem, at };
  };

  const used = new Map();
  for (const [name, variant] of Object.entries(outfit.variants)) {
    const { elements } = variant;
    const torsoFill = elements.find(starts('M39.5 83.6'))?.attributes.fill;
    if (!torsoFill) throw changed('no torso in an outfit');
    splitArm(elements, 'right');
    const sleeve = splitArm(elements, 'left');
    used.set(variant, ['left', 'right'].map((side) => `${side}Forearm${sleeve.kind}`)
      .concat(`lyingArms${sleeve.kind}`));
    if (name === 'coat') {
      // Sitting, the coat ends at the floor.
      const { hem, at } = splitHem(elements,
        starts('M39.5 83.6', 'm79.5 83.6', 'M57 83.6'), 'longCoat');
      const short = hem.map((element) => ({
        ...element,
        attributes: {
          ...element.attributes,
          d: element.attributes.d.replaceAll('v30', 'v25'),
        },
      }));
      elements.splice(at, 0, part('shortCoat', short, sitting));
      splitHem(elements, starts('M42 113.6'), 'longCoatShadow');
    }
    if (name === 'dress') {
      splitHem(elements, starts('M37 108.6', 'm82 108.6'), 'skirt');
      splitHem(elements, starts('M42 116.1'), 'skirtShadow');
    }

    const capital = name[0].toUpperCase() + name.slice(1);
    const torso = name === 'coat'
      ? part('lyingCoat', lyingTorso(29), lying)
      : part('lyingTorso', lyingTorso(), lying);
    variant.elements = [
      part(`upright${capital}`, elements, upright),
      filled(sleeve.fill, [part('lyingSleeve', lyingSleeve('right'), lying)]),
      // The torso is in front of the skirt.
      ...(name === 'dress'
        ? [part('lyingSkirt', [filled(color('jacket'), behind(box, 37, 45, 12.5, LIE.hips, 7))], lying)]
        : []),
      filled(torsoFill, [torso]),
      ...(sleeve.striped
        ? [part('lyingStripes', [lyingStripes(TORSO.x, 40, 12, [12, 17, 22, 27])], lying)]
        : []),
      filled(sleeve.fill, [part('lyingShoulder', lyingShoulder(), lying)]),
    ];
  }
  // Drawn by the pose, in front of the legs.
  part('lapSkirt', sittingSkirt(), sitting);

  for (const [name, variant] of Object.entries(outfit.variants)) {
    variant.hides = [
      ...(variant.hides ?? []),
      ...[...forearms].filter((forearm) => !used.get(variant).includes(forearm)),
      ...(name === 'dress' ? [] : ['lapSkirt']),
    ];
  }
  return { parts, forearms: [...forearms] };
}

/** Replaces elements at any depth; `replace` returns undefined to keep one. */
function rewrite(elements, replace) {
  return elements.flatMap((element) =>
    replace(element) ??
      (element.children
        ? { ...element, children: rewrite(element.children, replace) }
        : element));
}

/**
 * Returns a copy of the definition with the `pose` component added. `tails`
 * names the components that are drawn behind the body and have to move to its
 * other end when lying.
 */
export function withPoses(definition, { tails = [] } = {}) {
  const posed = structuredClone(definition);
  const { canvas, components } = posed;
  const { width, height } = canvas;
  const { parts, forearms } = splitOutfits(components.outfit);

  const upright = (pose) => pose !== 'lying';
  const lying = (pose) => !upright(pose);
  const add = (name, elements, shownIn) => {
    parts[name] = { elements, shownIn };
    return component(name);
  };
  const addParts = (element) => {
    if (starts('M32.5 86.5H40')(element)) {
      return [add('chinShadow', [element], upright)];
    }
    if (element.type !== 'component') return undefined;
    if (element.name === 'top') {
      return [
        add('uprightTop', [element], upright),
        add('lyingTop', cutAtFloor([element]), lying),
        ...forearms.map((name) => component(name)),
      ];
    }
    if (tails.includes(element.name)) {
      const { elements } = components[element.name].variants.default;
      parts[element.name] = { elements, shownIn: upright };
      return [
        element,
        add(`${element.name}Lying`, [translated(LYING_TAIL, elements)], lying),
      ];
    }
    return undefined;
  };
  for (const { variants } of Object.values(components)) {
    for (const variant of Object.values(variants)) {
      variant.elements = rewrite(variant.elements, addParts);
    }
  }
  const standing = rewrite(canvas.elements, addParts);
  const body = standing.find((element) => element.name === 'g' && element.children);
  if (!body) throw changed('no body group on the canvas');
  const sitting = [
    sittingShadow,
    sittingHips(),
    {
      ...body,
      children: [translated([0, SIT], body.children)],
    },
    ...sittingLegs(),
    component('lapSkirt'),
  ];
  // Without the body's own animation, which would lift the chin off the floor.
  const lyingDown = [
    lyingShadow,
    translated([LIE.x, LIE.y], [...lyingLegs(), ...body.children]),
  ];
  const drawings = { sitting, lying: lyingDown };

  for (const [name, { elements }] of Object.entries(parts)) {
    components[name] = { width, height, variants: { default: { elements } } };
  }
  const poses = Object.keys(POSES).map((pose, i) => [
    pose,
    {
      // Other poses are only drawn on request, so that seeds keep their avatar.
      weight: i === 0 ? 1 : 0,
      hides: Object.keys(parts).filter((name) => !parts[name].shownIn(pose)),
      elements: structuredClone(drawings[pose] ?? standing),
    },
  ]);
  components.pose = { width, height, variants: Object.fromEntries(poses) };
  canvas.elements = [component('pose')];
  return posed;
}
