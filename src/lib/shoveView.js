// Turns the simulated robot into a grid of character tones, seen from its front left and a little above.
export const CELL_RATIO = 0.6; // character width / height
export const ROWS = 66;
const METRES_TALL = 2.05;
const FLOOR = 0.17; // metres of view below the floor line
const YAW = 0.6;
const PITCH = 0.16;

const RIGHT = [-Math.sin(YAW), Math.cos(YAW), 0];
const UP = [-Math.sin(PITCH) * Math.cos(YAW), -Math.sin(PITCH) * Math.sin(YAW), Math.cos(PITCH)];
const NEAR = [Math.cos(PITCH) * Math.cos(YAW), Math.cos(PITCH) * Math.sin(YAW), Math.sin(PITCH)];
const LIGHT = [0.62, 0.05, 0.78];
const PER_METRE = ROWS / METRES_TALL;

/** World direction of a push to the right of the picture */
export const PUSH_RIGHT = [RIGHT[0], RIGHT[1]];

/** World point to [column, row], with `centre` metres along the picture in the middle column */
export function place(x, y, z, cols, centre) {
  return [
    cols / 2 + ((RIGHT[0] * x + RIGHT[1] * y - centre) * PER_METRE) / CELL_RATIO,
    ROWS - (UP[0] * x + UP[1] * y + UP[2] * z + FLOOR) * PER_METRE,
  ];
}

/** Where a world point sits along the picture, in metres */
export const along = (x, y) => RIGHT[0] * x + RIGHT[1] * y;

/** body.bin: 12 bytes a point: position (i16 x3, 1/20000 m), normal (i8 x3), brightness, body, spare */
export function readPoints(buffer) {
  const count = buffer.byteLength / 12;
  const view = new DataView(buffer);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const shade = new Float32Array(count);
  const body = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      position[i * 3 + k] = view.getInt16(i * 12 + k * 2, true) / 20000;
      normal[i * 3 + k] = view.getInt8(i * 12 + 6 + k) / 127;
    }
    shade[i] = view.getUint8(i * 12 + 9) / 255;
    body[i] = view.getUint8(i * 12 + 10);
  }
  return { count, position, normal, shade, body };
}

/** Tones 0 to 9 for each cell, 255 where there is no robot */
export function render(points, sim, cols, centre) {
  const tones = new Uint8Array(cols * ROWS).fill(255);
  const depth = new Float32Array(cols * ROWS).fill(-Infinity);
  const { xpos, xmat } = sim;
  for (let i = 0; i < points.count; i += 1) {
    const b = sim.bodies[points.body[i]];
    const world = (v, r) =>
      xmat[b * 9 + r * 3] * v[i * 3] + xmat[b * 9 + r * 3 + 1] * v[i * 3 + 1] + xmat[b * 9 + r * 3 + 2] * v[i * 3 + 2];
    const nx = world(points.normal, 0);
    const ny = world(points.normal, 1);
    const nz = world(points.normal, 2);
    if (nx * NEAR[0] + ny * NEAR[1] + nz * NEAR[2] <= 0) continue;
    const x = world(points.position, 0) + xpos[b * 3];
    const y = world(points.position, 1) + xpos[b * 3 + 1];
    const z = world(points.position, 2) + xpos[b * 3 + 2];
    const [c, r] = place(x, y, z, cols, centre);
    const col = Math.floor(c);
    const row = Math.floor(r);
    if (col < 0 || col >= cols || row < 0 || row >= ROWS) continue;
    const at = row * cols + col;
    const d = x * NEAR[0] + y * NEAR[1] + z * NEAR[2];
    if (d <= depth[at]) continue;
    depth[at] = d;
    const light = 0.3 + 0.75 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
    tones[at] = Math.min(9, Math.floor((0.12 + points.shade[i]) * light * 9.5));
  }
  return tones;
}
