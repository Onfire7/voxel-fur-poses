<img src="assets/icon.svg" width="64" height="64" alt="">

# Voxel Fur Poses

[Voxel Fur](https://github.com/Onfire7/voxel-fur) whose animals can also sit, lie down, wave,
cheer and hold things.

A [DiceBear](https://www.dicebear.com) avatar style: anthropomorphic animals on the body of DiceBear's
[Voxel Art](https://www.dicebear.com/styles/voxel-art/), so both styles can be mixed freely.

![All 16 animals](assets/animals.png)

## Usage

The style is a definition file for `@dicebear/core` 11: [`dist/voxel-fur-poses.json`](dist/voxel-fur-poses.json).

```js
import { Avatar, Style } from '@dicebear/core';
import voxelFur from './dist/voxel-fur-poses.json' with { type: 'json' };

const style = new Style(voxelFur);

new Avatar(style, { seed: 'Felix' }).toString();
new Avatar(style, { seed: 'Felix', animalVariant: 'fox', foxColor: '#d4602a' }).toString();
```

| Option | Values |
| --- | --- |
| `animalVariant` | `bear` `cat` `cow` `deer` `dog` `fox` `koala` `lion` `monkey` `mouse` `panda` `pig` `rabbit` `raccoon` `tiger` `wolf` |
| `poseVariant` | `standing` `sitting` (on the floor) `chair` `lying` |
| `armsVariant` | `down` `leftUp` `rightUp` `bothUp` `waving` `cheering` `onHips` `holding` |
| `itemVariant` | What `holding` arms hold: `cup` `book` `phone` `flower` `balloon` `sign` |
| `chairVariant` | `wooden` `stool` |
| `itemColor`, `chairColor` | Colors of the item and the chair. |
| `<animal>Color` | Fur color of that animal, e.g. `foxColor`. Pale and dark markings follow it. |
| `wagAnimation` | Tail animation, next to Voxel Art's `blink` and `stretch`. `animation: true` plays all. |
| `waveAnimation` `cheerAnimation` `hopAnimation` `sipAnimation` `bobAnimation` | Waving hand, cheering arms, the hop that goes with them, drinking from the cup, floating balloon. |

### Poses

![All poses](assets/poses.png)

Avatars stand with their arms down unless you ask for something else. Pass one variant, or several to let the
seed choose. Pose and arms can be combined freely, except that `lying` has arms of its own:

```js
new Avatar(style, { seed: 'Felix', armsVariant: 'waving', animation: true }).toString();
new Avatar(style, { seed: 'Felix', poseVariant: 'chair', armsVariant: 'holding', itemVariant: 'cup' }).toString();
new Avatar(style, { seed: 'Felix', poseVariant: ['standing', 'sitting'] }).toString();
```

- Left and right are the avatar's own, so `leftUp` raises the hand on the right of the image.
- `chairProbability: 0` leaves out the chair, to put the avatar on a seat of your own. The feet are where they are
  when standing.
- Lying avatars keep still when `stretch` plays.
- To put several avatars with the same seed but different poses or items inline into one page, set
  `idRandomization: true`. Otherwise they share ids, and all look like the first one.

## Compatibility with Voxel Art

Canvas, legs, outfits, hands, eyes, eyebrows, cheeks, glasses, mouths, hair and hats are taken from the
Voxel Art definition unchanged, and so are their option names. The same seed gives the same outfit, face
and clothing colors in both styles.

![The same seeds in both styles](assets/same-seed.png)

Differences:

- `skinColor` is replaced by the fur colors; DiceBear ignores it here.
- Poses, arms and items do not exist in Voxel Art. Both styles match in the default pose.
- `beard` and `nose` are gone, the muzzle takes their place. The mouth moves with the muzzle.
- `top` has no `animalEars` and `bunnyEars` hoods and shows up in 45 % of avatars instead of 96 %
  (`topProbability`). Without the hoods, a seed can get a different hairstyle than in Voxel Art.

## Related styles

- [Voxel Art Poses](https://github.com/Onfire7/voxel-art-poses) and
  [Voxel Bot Poses](https://github.com/Onfire7/voxel-bot-poses) have the same poses for people and robots.
- [Voxel Fur](https://github.com/Onfire7/voxel-fur) is this style without poses.

## Development

```sh
npm install
npm run build     # src/ + @dicebear/styles -> dist/voxel-fur-poses.json
npm run preview   # writes preview.html
npm test
```

Animals live in [`src/animals.js`](src/animals.js). To add one, add an entry with its colors, muzzle, ears,
markings and tail.

Poses live in [`src/poses.js`](src/poses.js), arms in [`src/arms.js`](src/arms.js) and items in
[`src/items.js`](src/items.js). `withPoses` also works on the Voxel Art definition itself. The
arms, hems and tails it splits off (`leftSleeve`, `longCoat`, `foxTailLying`, …) show up as components with options of
their own; the pose picks them, so there is no need to set those.

## License

[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), like Voxel Art, which it is based on.
