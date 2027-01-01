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
};

const color = (name) => ({ type: 'color', name });
const filled = (fill, children) =>
  group(children, fill === undefined ? {} : { attributes: { fill } });

/** Arms are a bit darker than the torso, so that they stand out from it. */
function armBox(x, y, w, h) {
  const [base, ...faces] = box(x, y, w, h, ARM.depth);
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

  /** Replaces the lowered arm and returns the name of the matching forearm. */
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
      forearms.add(name);
      return name;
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
    used.set(variant, [splitArm(elements, 'right'), splitArm(elements, 'left')]);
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

/** Inserts elements behind every reference to a component. */
function insertAfter(elements, name, added) {
  return elements.flatMap((element) => {
    const copy = element.children
      ? { ...element, children: insertAfter(element.children, name, added) }
      : element;
    return element.type === 'component' && element.name === name ? [copy, ...added] : [copy];
  });
}

/** Returns a copy of the definition with the `pose` component added. */
export function withPoses(definition) {
  const posed = structuredClone(definition);
  const { canvas, components } = posed;
  const { width, height } = canvas;
  const { parts, forearms } = splitOutfits(components.outfit);

  const refs = forearms.map((name) => component(name));
  for (const { variants } of Object.values(components)) {
    for (const variant of Object.values(variants)) {
      variant.elements = insertAfter(variant.elements, 'top', refs);
    }
  }
  const standing = insertAfter(canvas.elements, 'top', refs);
  const body = standing.find((element) => element.name === 'g' && element.children);
  if (!body) throw changed('no body group on the canvas');
  const sitting = [
    sittingShadow,
    sittingHips(),
    {
      ...body,
      children: [group(body.children, { attributes: { transform: `translate(0 ${SIT})` } })],
    },
    ...sittingLegs(),
    component('lapSkirt'),
  ];

  for (const [name, { elements }] of Object.entries(parts)) {
    components[name] = { width, height, variants: { default: { elements } } };
  }
  const poses = Object.keys(POSES).map((pose, i) => [
    pose,
    {
      // Other poses are only drawn on request, so that seeds keep their avatar.
      weight: i === 0 ? 1 : 0,
      hides: Object.keys(parts).filter((name) => !parts[name].shownIn(pose)),
      elements: structuredClone(pose === 'sitting' ? sitting : standing),
    },
  ]);
  components.pose = { width, height, variants: Object.fromEntries(poses) };
  canvas.elements = [component('pose')];
  return posed;
}
