import { mkdirSync, writeFileSync } from 'node:fs';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import { createDefinition } from '../src/definition.js';

const target = new URL('../dist/voxel-fur-poses.json', import.meta.url);
mkdirSync(new URL('.', target), { recursive: true });
writeFileSync(target, JSON.stringify(createDefinition(voxelArt)) + '\n');
