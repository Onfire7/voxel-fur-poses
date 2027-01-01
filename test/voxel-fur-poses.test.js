import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import voxelFur from '../dist/voxel-fur-poses.json' with { type: 'json' };
import { createDefinition } from '../src/definition.js';
import { withPoses } from '../src/poses.js';

const human = new Style(voxelArt); // Style validates against the schema.
const fur = new Style(voxelFur);
const animals = Object.keys(voxelFur.components.animal.variants);
const svg = (style, options) => new Avatar(style, options).toString();
const poses = Object.keys(voxelFur.components.pose.variants);
const armsVariants = Object.keys(voxelFur.components.arms.variants);
const items = Object.keys(voxelFur.components.item.variants);
/** Every combination of pose, arms and, where it matters, item. */
const combinations = poses.flatMap((poseVariant) =>
  armsVariants.flatMap((armsVariant) =>
    armsVariant === 'holding'
      ? items.map((itemVariant) => ({ poseVariant, armsVariant, itemVariant }))
      : [{ poseVariant, armsVariant }]));
const outfits = Object.keys(voxelArt.components.outfit.variants);
const SKIN = '#123456';

/**
 * Every path of an SVG in drawing order, with the fill it inherits from groups
 * and the offset it is drawn at.
 */
function draw(text, inherited) {
  const root = { attributes: '', children: [] };
  const byId = new Map();
  const open = [root];
  for (const [tag, close, name, attributes] of text.matchAll(/<(\/?)(defs|g|path|use)\b([^>]*)>/g)) {
    if (close) {
      open.pop();
      continue;
    }
    const node = { name, attributes, children: [] };
    open.at(-1).children.push(node);
    if (!tag.endsWith('/>')) open.push(node);
    const id = attributes.match(/\sid="([^"]*)"/)?.[1];
    if (id) byId.set(id, node);
  }
  const result = [];
  const walk = (node, fill, [dx, dy]) => {
    const get = (key) => node.attributes.match(new RegExp(`\\s${key}="([^"]*)"`))?.[1];
    const [x, y] = get('transform')?.match(/^translate\((\S+) (\S+)\)$/)?.slice(1).map(Number) ?? [0, 0];
    const at = [dx + x, dy + y];
    fill = get('fill') ?? fill;
    if (node.name === 'path') result.push({ d: get('d'), fill, opacity: get('fill-opacity') ?? 1, at });
    if (node.name === 'use') walk(byId.get(get('href').slice(1)), fill, at);
    for (const child of node.children) if (child.name !== 'defs') walk(child, fill, at);
  };
  walk(root, inherited, [0, 0]);
  return result;
}
const paths = (text, inherited) =>
  draw(text, inherited).map(({ d, fill, opacity }) => `${d}|${fill}|${opacity}`);

test('dist is up to date with the sources', () => {
  assert.deepEqual(voxelFur, JSON.parse(JSON.stringify(createDefinition(voxelArt))));
});

test('canvas, shadow, shoes and legs match Voxel Art', () => {
  const lower = (elements) => elements.filter((e) => e.name === 'path');
  const original = lower(voxelArt.canvas.elements);
  assert.ok(original.length > 10);
  const { pose, standingFigure } = voxelFur.components;
  assert.deepEqual([
    ...lower(pose.variants.standing.elements),
    ...lower(standingFigure.variants.default.elements),
  ], original);
  assert.equal(voxelFur.canvas.width, voxelArt.canvas.width);
  assert.equal(voxelFur.canvas.height, voxelArt.canvas.height);
});

for (const part of ['eyes', 'eyebrows', 'cheeks', 'glasses', 'mouth', 'top']) {
  test(`${part} is drawn exactly as in Voxel Art, with fur for skin`, () => {
    for (const [name, variant] of Object.entries(voxelFur.components[part].variants)) {
      const original = structuredClone(voxelArt.components[part].variants[name]);
      for (const { attributes } of original.elements) {
        if (attributes.fill?.name === 'skin') delete attributes.fill;
      }
      assert.deepEqual(variant, original, name);
    }
  });
}

test('the same seed keeps outfit, face and colors in both styles', () => {
  for (let i = 0; i < 50; i++) {
    const seed = `seed-${i}`;
    const used = (style) =>
      [...svg(style, { seed, topProbability: 0 }).matchAll(/<g id="((?:outfit|eyes|eyebrows|cheeks|glasses|mouth)-\w+)/g)]
        .map((m) => m[1]).sort();
    assert.deepEqual(used(fur), used(human), seed);
  }
});

for (const animal of animals) {
  test(`${animal}: outfit and hands line up with Voxel Art`, () => {
    for (const outfitVariant of outfits) {
      const options = { seed: 'x', outfitVariant, topProbability: 0, beardProbability: 0 };
      const mine = new Set(paths(svg(fur, { ...options, animalVariant: animal, [`${animal}Color`]: SKIN }), SKIN));
      const theirs = svg(human, { ...options, skinColor: SKIN });
      const outfit = theirs.match(/<g id="outfit-[^>]*>(.*?)<\/g>/)[1];
      for (const path of paths(outfit, SKIN)) {
        assert.ok(mine.has(path), `${outfitVariant}: ${path}`);
      }
    }
  });

  test(`${animal}: stays on the canvas in every pose`, () => {
    for (const combination of combinations) {
      const { poseVariant } = combination;
      const text = svg(fur, {
        seed: 'x', animalVariant: animal, outfitVariant: 'dress', topProbability: 0, ...combination,
      });
      for (const { d, at } of draw(text)) {
        // Generated artwork uses absolute M/L polygons and M..h..v..h rectangles.
        for (const [, px, py] of d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
          const [x, y] = [+px + at[0], +py + at[1]];
          // Tails move by 2.5 when they wag.
          assert.ok(x >= 0 && x <= (poseVariant === 'lying' ? 125.5 : 128) && y >= 0 && y <= 128, `${JSON.stringify(combination)}: ${x} ${y}`);
        }
      }
    }
  });

  test(`${animal}: gradients and custom colors render`, () => {
    const text = svg(fur, {
      seed: 'x', animalVariant: animal,
      [`${animal}Color`]: ['#ff0000', '#0000ff'], [`${animal}ColorFill`]: 'linear',
    });
    assert.match(text, /<g fill="url\(#[^)]+\)"/);
  });
}

test('tails move to the other end of the body when lying', () => {
  for (const animal of animals) {
    const tails = (poseVariant) =>
      [...svg(fur, { seed: 'x', animalVariant: animal, poseVariant }).matchAll(/data-dicebear-component="(\w+Tail\w*)"/g)]
        .map((m) => m[1]);
    const has = voxelFur.components[`${animal}Tail`] !== undefined;
    assert.deepEqual(tails('standing'), has ? [`${animal}Tail`] : []);
    assert.deepEqual(tails('lying'), has ? [`${animal}TailLying`] : []);
  }
});

test('avatars stand with lowered arms unless something else is requested', () => {
  const picks = (seed, options) => new Avatar(fur, { seed, ...options }).toJSON().options;
  for (let i = 0; i < 200; i++) {
    const { poseVariant, armsVariant } = picks(`seed-${i}`);
    assert.deepEqual([poseVariant, armsVariant], ['standing', 'down']);
  }
  const mixed = Array.from({ length: 200 }, (_, i) =>
    picks(`seed-${i}`, { poseVariant: poses, armsVariant: armsVariants }));
  assert.deepEqual(new Set(mixed.map((m) => m.poseVariant)), new Set(poses));
  const [lying, upright] = [true, false].map((is) =>
    mixed.filter((m) => (m.poseVariant === 'lying') === is).map((m) => m.armsVariant));
  assert.deepEqual(new Set(upright), new Set(armsVariants));
  assert.deepEqual(new Set(lying), new Set([undefined])); // Has arms of its own.
});

test('poses leave standing Voxel Art avatars as they are', () => {
  const posed = new Style(withPoses(voxelArt));
  for (const outfitVariant of outfits) {
    for (let i = 0; i < 10; i++) {
      const options = { seed: `seed-${i}`, outfitVariant };
      assert.deepEqual(draw(svg(posed, options)), draw(svg(human, options)), outfitVariant);
    }
  }
});

for (const pose of poses) {
  test(`${pose}: every outfit has one arm and one hand per side`, () => {
    const upright = pose === 'lying' ? 0 : 1;
    for (const combination of combinations.filter((c) => c.poseVariant === pose)) {
      for (const outfitVariant of outfits) {
        const text = svg(fur, { seed: 'x', outfitVariant, ...combination });
        const drawn = [...text.matchAll(/data-dicebear-component="(\w+)"/g)].map((m) => m[1]);
        const count = (pattern) => drawn.filter((name) => pattern.test(name)).length;
        const message = JSON.stringify({ outfitVariant, ...combination });
        for (const side of ['left', 'right']) {
          const bare = count(new RegExp(`^${side}BareArm(Raising)?$`));
          const arms = count(new RegExp(`^${side}(Sleeve|[A-Z][a-z]+Shoulder)(Raising)?$`));
          const hands = count(new RegExp(`^${side}(Hand|HipsHand|[A-Z][a-z]+FrontHand)(Raising)?$`));
          assert.equal(arms + bare, upright, message);
          assert.equal(hands + bare, upright, message);
        }
        assert.equal(count(/^item$/), combination.armsVariant === 'holding' ? upright : 0, message);
        assert.equal(count(/^lying(Torso|Coat)$/), 1 - upright, message);
        assert.equal(count(/^lyingHands$/), 1 - upright, message);
      }
    }
  });
}

test('the chair can be left out', () => {
  const chair = (options) => svg(fur, { seed: 'x', ...options }).includes('id="chair-');
  assert.equal(chair({ poseVariant: 'chair' }), true);
  assert.equal(chair({ poseVariant: 'chair', chairProbability: 0 }), false);
  assert.equal(chair({ poseVariant: 'standing' }), false);
});
