/** Writes preview.html: every animal bare and dressed, then both styles by seed. */
import { writeFileSync } from 'node:fs';
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import voxelFur from '../dist/voxel-fur-poses.json' with { type: 'json' };

const human = new Style(voxelArt);
const fur = new Style(voxelFur);
const img = (style, options) =>
  `<img width="180" height="180" alt="" src="${new Avatar(style, options).toDataUri()}">`;
const animals = Object.keys(voxelFur.components.animal.variants);
const poses = Object.keys(voxelFur.components.pose.variants);
const armsVariants = Object.keys(voxelFur.components.arms.variants);
const items = Object.keys(voxelFur.components.item.variants);
const seeds = Array.from({ length: 18 }, (_, i) => `seed-${i}`);

const section = (title, items) => `<h2>${title}</h2><div>${items.join('')}</div>`;
const html = `<!doctype html><meta charset="utf-8"><title>Voxel Fur Poses preview</title>
<style>body{font:16px system-ui;margin:16px}div{display:flex;flex-wrap:wrap;gap:6px}h2{font-size:18px}</style>
${section('Animals', animals.map((a) => img(fur, {
  seed: a, animalVariant: a, [`${a}ColorOrder`]: 'fixed', topProbability: 0, glassesProbability: 0,
  eyesVariant: 'open', mouthVariant: 'smile', eyebrowsProbability: 0, animation: true,
})))}
${poses.map((poseVariant, j) => section(`Pose: ${poseVariant}`, armsVariants.map((armsVariant, i) => {
  const a = animals[(i + j * armsVariants.length) % animals.length];
  return img(fur, { seed: a, animalVariant: a, poseVariant, armsVariant, animation: true });
}))).join('')}
${section('Items', items.map((itemVariant, i) => img(fur, {
  seed: itemVariant, animalVariant: animals[i], armsVariant: 'holding', itemVariant, animation: true,
})))}
${section('Random', seeds.concat(seeds.map((s) => s + 'b')).map((seed) => img(fur, { seed, animation: true })))}
${section('Same seed in Voxel Art and Voxel Fur', seeds.slice(0, 9).flatMap((seed) => [
  img(human, { seed }), img(fur, { seed }),
]))}`;
writeFileSync(new URL('../preview.html', import.meta.url), html);
