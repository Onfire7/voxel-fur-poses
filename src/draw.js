/** Helpers shared by the poses, the arms and the things they hold. */
import { box, flat, group } from './voxel.js';

export const color = (name) => ({ type: 'color', name });

/** A group whose content inherits `fill`. */
export const filled = (fill, children) =>
  group(children, fill === undefined ? {} : { attributes: { fill } });

export const colored = (name, children) => filled(color(name), children);

export const translated = ([x, y], children) =>
  group(children, { attributes: { transform: `translate(${x} ${y})` } });

/** White stripes, as on the striped shirt of Voxel Art. */
export const stripes = (rects) => flat(rects, '#ffffff', 0.4);

/**
 * Moves elements through fixed positions, given as [percent, value]. Blocks
 * jump from one position to the next unless another easing is given.
 */
export function animated(name, duration, steps, children, easing = 'hold') {
  const tracks = Object.fromEntries(
    Object.entries(steps).map(([track, positions]) => [
      track,
      {
        keyframes: [...positions, [100, positions[0][1]]].map(([at, value]) =>
          at === 100 ? { at, value } : { at, value, easing }),
      },
    ]),
  );
  return group(children, { animations: [{ name, duration, tracks }] });
}

/** Arms are a bit darker than the torso, so that they stand out from it. */
export function armBox(x, y, w, h, depth = 6) {
  const [base, ...faces] = box(x, y, w, h, depth);
  const shade = { ...base.attributes, fill: '#000000', 'fill-opacity': '.08' };
  return [base, { ...base, attributes: shade }, ...faces];
}
