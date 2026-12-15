/**
 * The sign-in painting as a real-time 2D rig in WebGL: the rider and horse are a mesh skinned to
 * ten bones (body, rider, hat, horse head, forelegs, hind leg), the cloak, hat streamers and tail
 * ripple as waves, and flecks of ink and dust fly off behind. The canvas is transparent: the
 * rider, the sun and its haze sit straight on the dark page.
 *
 * Two images feed it. The atlas (public/signin-rider-atlas.webp) holds the rider in its left half
 * (the right half, background strokes for a paper version, is not drawn). The mask
 * (public/signin-rider-mask.webp) holds the figure's outline (red), a warm rim light (green) and
 * its inner edge (blue).
 *
 * Every position below is a pixel of the painting (896 × 1344, y down).
 */

const WIDTH = 896;
const HEIGHT = 1344;
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

const PAPER = [0.9275, 0.9118, 0.8729] as const;
const SUN_COLOR = [0.835, 0.415, 0.19] as const;
/** Centre and radius. */
const SUN = [690, 300, 118] as const;
/** Centre, radius and strength of the glow behind the rider. */
const HAZE = [505, 470, 290, 0.3] as const;
/** The painting's height as a share of the canvas height. */
const FIT = 0.95;
/** Seconds per gallop stride at normal speed. */
const STRIDE = 1.15;
const MAX_PARTICLES = 220;

// ---------- shapes: signed distances, negative inside ----------

type Polygon = readonly number[]; // x, y, x, y …

function boxDistance(px: number, py: number, x0: number, y0: number, x1: number, y1: number) {
  const dx = Math.abs(px - (x0 + x1) / 2) - (x1 - x0) / 2;
  const dy = Math.abs(py - (y0 + y1) / 2) - (y1 - y0) / 2;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
}

function capsuleDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  r: number
) {
  const bax = bx - ax;
  const bay = by - ay;
  const along = ((px - ax) * bax + (py - ay) * bay) / (bax * bax + bay * bay);
  const h = Math.max(0, Math.min(1, along));
  return Math.hypot(px - ax - bax * h, py - ay - bay * h) - r;
}

function ellipseDistance(px: number, py: number, cx: number, cy: number, rx: number, ry: number) {
  return (Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) * Math.min(rx, ry);
}

function polygonDistance(px: number, py: number, p: Polygon) {
  let nearest = 1e9;
  let inside = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i];
    const yi = p[i + 1];
    const xj = p[j];
    const yj = p[j + 1];
    const ex = xi - xj;
    const ey = yi - yj;
    const wx = px - xj;
    const wy = py - yj;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const dx = wx - ex * t;
    const dy = wy - ey * t;
    nearest = Math.min(nearest, dx * dx + dy * dy);
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside ? -Math.sqrt(nearest) : Math.sqrt(nearest);
}

/** 1 inside, 0 outside, with a smooth edge `feather` px either side. */
function soft(distance: number, feather: number) {
  const t = Math.max(0, Math.min(1, (feather - distance) / (2 * feather)));
  return t * t * (3 - 2 * t);
}

// ---------- the rig ----------

// prettier-ignore
const SHAPES = {
  rider: [300,168, 382,146, 470,148, 522,188, 505,262, 474,332, 452,420, 446,560, 404,604, 300,606, 266,522, 280,300],
  cape: [12,332, 58,298, 138,210, 250,188, 330,182, 346,250, 336,332, 302,420, 252,492, 128,484, 38,452, 12,402],
  streamers: [228,14, 330,8, 402,38, 384,102, 300,108, 232,78],
  head: [500,194, 572,188, 628,230, 658,300, 652,420, 628,522, 572,538, 520,502, 506,420, 496,300],
  nearForeleg: [468,924, 532,934, 532,976, 488,1010, 474,1078, 418,1082, 372,1032, 370,974, 398,934],
  farForeleg: [584,898, 632,902, 634,962, 582,1042, 540,1058, 494,1048, 494,990, 545,958, 578,924],
  hindLeg: [256,828, 346,822, 364,980, 352,1150, 366,1344, 288,1344, 280,1150, 260,980],
  tail: [232,698, 264,718, 270,792, 252,842, 222,922, 172,1032, 108,1044, 36,962, 12,904, 58,850, 120,788, 178,728],
} satisfies Record<string, Polygon>;

/** Each bone turns about its pivot, carried by its parent. */
const BONES = [
  { parent: -1, x: 420, y: 760 }, // 0 body
  { parent: 0, x: 400, y: 592 }, // 1 rider
  { parent: 1, x: 455, y: 210 }, // 2 hat and head
  { parent: 0, x: 545, y: 262 }, // 3 horse head
  { parent: 0, x: 495, y: 792 }, // 4 near foreleg, upper
  { parent: 4, x: 492, y: 945 }, // 5 near foreleg, lower
  { parent: 0, x: 574, y: 796 }, // 6 far foreleg, upper
  { parent: 6, x: 605, y: 918 }, // 7 far foreleg, lower
  { parent: 0, x: 300, y: 832 }, // 8 hind leg
  { parent: 8, x: 316, y: 1082 }, // 9 hind leg, below the hock
] as const;
const BONE_COUNT = BONES.length;

/** How strongly each bone pulls on a point, written to `out` (sums to 1). */
function skinWeights(x: number, y: number, out: number[]) {
  const hind = soft(polygonDistance(x, y, SHAPES.hindLeg), 14);
  const pull = [
    0,
    Math.max(
      soft(polygonDistance(x, y, SHAPES.rider), 18),
      soft(polygonDistance(x, y, SHAPES.cape), 14)
    ),
    Math.max(
      soft(ellipseDistance(x, y, 430, 100, 150, 100), 16),
      soft(polygonDistance(x, y, SHAPES.streamers), 12)
    ),
    soft(polygonDistance(x, y, SHAPES.head), 14),
    soft(capsuleDistance(x, y, 495, 790, 492, 940, 34), 12),
    soft(polygonDistance(x, y, SHAPES.nearForeleg), 12),
    soft(capsuleDistance(x, y, 572, 795, 605, 912, 30), 12),
    soft(polygonDistance(x, y, SHAPES.farForeleg), 12),
    hind,
    hind * soft(boxDistance(x, y, 240, 1086, 420, 1420), 28),
  ];
  out.fill(0);
  out[0] = 1;
  for (let i = 1; i < BONE_COUNT; i++) {
    if (pull[i] <= 0) continue;
    for (let k = 0; k < BONE_COUNT; k++) out[k] *= 1 - pull[i];
    out[i] += pull[i];
  }
}

/** Cloth and hair: ripples running from (x, y) along (dx, dy), growing over `reach` px. */
const WAVES = [
  { shape: SHAPES.cape, feather: 14, x: 330, y: 262, dx: -1, dy: 0.3, reach: 300, length: 250, amp: 15, phase: 0 },
  { shape: SHAPES.streamers, feather: 12, x: 392, y: 56, dx: -1, dy: 0.12, reach: 150, length: 140, amp: 6, phase: 0.9 },
  { shape: SHAPES.tail, feather: 16, x: 256, y: 766, dx: -0.62, dy: 0.78, reach: 300, length: 230, amp: 17, phase: 1.7 },
].map((w) => {
  const l = Math.hypot(w.dx, w.dy);
  return { ...w, dx: w.dx / l, dy: w.dy / l };
});
const WAVE_COUNT = WAVES.length;

const waveWeight = (w: number, x: number, y: number) =>
  soft(polygonDistance(x, y, WAVES[w].shape), WAVES[w].feather);

/** Where flecks of ink and dust leave the painting. */
const EMITTERS = {
  cape: [[22, 404], [48, 336], [96, 302], [70, 426], [140, 452]],
  streamers: [[238, 40], [252, 70]],
  tail: [[52, 924], [104, 1004], [24, 900], [150, 1020]],
  forehooves: [[402, 1000], [520, 1032], [448, 1060]],
  hindHoof: [[322, 1296]],
};

// ---------- the mesh at rest ----------

const COLUMNS = 56;
const ROWS = 84;
const VERTICES = (COLUMNS + 1) * (ROWS + 1);

function buildMesh() {
  const rest = new Float32Array(VERTICES * 2);
  const uv = new Float32Array(VERTICES * 2);
  const boneWeights = new Float32Array(VERTICES * BONE_COUNT);
  const waveWeights = new Float32Array(VERTICES * WAVE_COUNT);
  const weights = new Array<number>(BONE_COUNT).fill(0);
  for (let row = 0, v = 0; row <= ROWS; row++) {
    for (let column = 0; column <= COLUMNS; column++, v++) {
      const x = (column / COLUMNS) * WIDTH;
      const y = (row / ROWS) * HEIGHT;
      rest.set([x, y], v * 2);
      uv.set([column / COLUMNS, row / ROWS], v * 2);
      skinWeights(x, y, weights);
      boneWeights.set(weights, v * BONE_COUNT);
      for (let w = 0; w < WAVE_COUNT; w++) waveWeights[v * WAVE_COUNT + w] = waveWeight(w, x, y);
    }
  }
  const indices = new Uint16Array(COLUMNS * ROWS * 6);
  for (let row = 0, n = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++, n += 6) {
      const a = row * (COLUMNS + 1) + column;
      const c = a + COLUMNS + 1;
      indices.set([a, c, a + 1, a + 1, c, c + 1], n);
    }
  }
  return { rest, uv, boneWeights, waveWeights, indices };
}

// ---------- shaders (all colours premultiplied) ----------

/** The sun and the haze around it. */
const SKY_VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;
const SKY_FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform vec3 uSun;
uniform vec3 uSunColor;
uniform vec4 uHaze;
uniform float uDpr;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d = p - uSun.xy;
  float angle = atan(d.y, d.x);
  // A hand-cut edge, not a perfect circle.
  float edge = uSun.z + (sin(angle * 5.0 + 0.6) + sin(angle * 11.0 + 1.7)) * 0.175 * uDpr;
  float sun = 1.0 - smoothstep(edge - 1.2 * uDpr, edge + 1.2 * uDpr, length(d));
  float border = min(min(p.x, uRes.x - p.x), min(p.y, uRes.y - p.y));
  float q = length(p - uHaze.xy) / uHaze.z;
  float haze = exp(-q * q) * uHaze.w * smoothstep(0.0, 48.0 * uDpr, border);
  gl_FragColor = vec4(uSunColor, 1.0) * sun + vec4(vec3(0.95, 0.45, 0.2) * haze, haze) * (1.0 - sun);
}
`;

const RIDER_VERTEX = `
attribute vec2 aPos;
attribute vec2 aUv;
uniform vec3 uView;
uniform vec2 uRes;
varying vec2 vUv;
void main() {
  vec2 s = aPos * uView.x + uView.yz;
  vUv = aUv;
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
}
`;
const RIDER_FRAGMENT = `
precision highp float;
uniform sampler2D uAtlas;
uniform sampler2D uMask;
uniform vec2 uResolution;
uniform vec3 uSunAt;
uniform vec3 uSunColor;
uniform vec3 uPaper;
varying vec2 vUv;
void main() {
  vec4 ink = texture2D(uAtlas, vec2(vUv.x * 0.4994, vUv.y));
  vec3 mask = texture2D(uMask, vUv).rgb;
  float fade = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x))
    * smoothstep(0.0, 0.04, vUv.y) * (1.0 - smoothstep(0.955, 1.0, vUv.y));
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  float sun = 1.0 - smoothstep(uSunAt.z - 1.5, uSunAt.z + 1.5, length(p - uSunAt.xy));
  // The figure keeps its paper, darkened towards its edge, and lets the sun show through.
  vec3 base = mix(mix(uPaper, vec3(0.10, 0.09, 0.10), 0.6 * (1.0 - mask.b)), uSunColor, sun);
  vec3 color = mix(base, ink.rgb, ink.a);
  // Lift the blackest ink off the dark page.
  float light = dot(color, vec3(0.3, 0.59, 0.11));
  color += (vec3(0.16, 0.14, 0.15) - color) * clamp(1.0 - light / 0.16, 0.0, 1.0) * 0.6;
  float figure = mask.r * fade;
  float rim = mask.g * 0.22 * fade * (1.0 - figure);
  gl_FragColor = vec4(color * figure + vec3(0.98, 0.72, 0.5) * rim, figure + rim);
}
`;

/** aData: size, opacity, seed, kind (0 ink, 1 dust). */
const FLECK_VERTEX = `
attribute vec2 aPos;
attribute vec4 aData;
uniform vec3 uView;
uniform vec2 uRes;
varying vec4 vData;
void main() {
  vec2 s = aPos * uView.x + uView.yz;
  vData = aData;
  gl_PointSize = max(1.0, aData.x * uView.x);
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
}
`;
const FLECK_FRAGMENT = `
precision mediump float;
varying vec4 vData;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float r = length(q) * 2.0;
  float dust = vData.w;
  float wobble = 1.0 - 0.16 * (sin(atan(q.y, q.x) * 3.0 + vData.z * 6.28) * 0.5 + 0.5) * (1.0 - dust);
  float shape = mix(1.0 - smoothstep(wobble - 0.22, wobble, r), pow(max(0.0, 1.0 - r), 1.6), dust);
  float a = shape * vData.y;
  gl_FragColor = vec4(mix(vec3(0.86, 0.81, 0.75), vec3(0.62, 0.52, 0.44), dust) * a, a);
}
`;

// ---------- the renderer ----------

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  opacity: number;
  dust: boolean;
  seed: number;
}

export interface InkRiderRenderer {
  /** Moves the scene on by `dt` seconds. */
  step(dt: number): void;
  /** Draws the scene as it stands; false, drawing nothing, while the canvas has no size. */
  draw(): boolean;
  /** A faster, bigger gallop. */
  setGallop(on: boolean): void;
  /** A gust: a little speed and some ink off the cloak and tail. */
  burst(): void;
  /** The horse rears up for a moment. */
  rear(): void;
  dispose(): void;
}

/** Eases `from` towards `to`, independent of the frame rate. */
const approach = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

/** Sets up WebGL for the painting, or returns null where it can't (the caller shows the still one). */
export function createInkRiderRenderer(
  canvas: HTMLCanvasElement,
  images: { atlas: HTMLImageElement; mask: HTMLImageElement }
): InkRiderRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    depth: false,
  });
  if (!gl || gl.isContextLost()) return null;

  const cleanUp: (() => void)[] = [];
  const dispose = () => cleanUp.splice(0).forEach((f) => f());

  const createProgram = (vertexSource: string, fragmentSource: string) => {
    const program = gl.createProgram();
    cleanUp.push(() => gl.deleteProgram(program));
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      cleanUp.push(() => gl.deleteShader(shader));
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
  };
  const createBuffer = (data: Float32Array<ArrayBuffer>, usage: number = gl.STATIC_DRAW) => {
    const buffer = gl.createBuffer();
    cleanUp.push(() => gl.deleteBuffer(buffer));
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    return buffer;
  };
  const createTexture = (unit: number, image: HTMLImageElement) => {
    const texture = gl.createTexture();
    cleanUp.push(() => gl.deleteTexture(texture));
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  const sky = createProgram(SKY_VERTEX, SKY_FRAGMENT);
  const rider = createProgram(RIDER_VERTEX, RIDER_FRAGMENT);
  const flecks = createProgram(FLECK_VERTEX, FLECK_FRAGMENT);
  if (!sky || !rider || !flecks) {
    dispose();
    return null;
  }

  const mesh = buildMesh();
  const positions = new Float32Array(VERTICES * 2);
  const fleckPositions = new Float32Array(MAX_PARTICLES * 2);
  const fleckData = new Float32Array(MAX_PARTICLES * 4);
  const skyBuffer = createBuffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const uvBuffer = createBuffer(mesh.uv);
  const positionBuffer = createBuffer(positions, gl.DYNAMIC_DRAW);
  const fleckPositionBuffer = createBuffer(fleckPositions, gl.DYNAMIC_DRAW);
  const fleckDataBuffer = createBuffer(fleckData, gl.DYNAMIC_DRAW);
  const indexBuffer = gl.createBuffer();
  cleanUp.push(() => gl.deleteBuffer(indexBuffer));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  createTexture(0, images.atlas);
  createTexture(1, images.mask);
  if (gl.getError() !== gl.NO_ERROR) {
    dispose();
    return null;
  }

  const at = {
    skyPos: gl.getAttribLocation(sky, 'aPos'),
    riderPos: gl.getAttribLocation(rider, 'aPos'),
    riderUv: gl.getAttribLocation(rider, 'aUv'),
    fleckPos: gl.getAttribLocation(flecks, 'aPos'),
    fleckData: gl.getAttribLocation(flecks, 'aData'),
  };
  const uniforms = {
    skyRes: gl.getUniformLocation(sky, 'uRes'),
    skySun: gl.getUniformLocation(sky, 'uSun'),
    skyHaze: gl.getUniformLocation(sky, 'uHaze'),
    skyDpr: gl.getUniformLocation(sky, 'uDpr'),
    riderView: gl.getUniformLocation(rider, 'uView'),
    riderRes: gl.getUniformLocation(rider, 'uRes'),
    riderResolution: gl.getUniformLocation(rider, 'uResolution'),
    riderSun: gl.getUniformLocation(rider, 'uSunAt'),
    fleckView: gl.getUniformLocation(flecks, 'uView'),
    fleckRes: gl.getUniformLocation(flecks, 'uRes'),
  };
  gl.useProgram(sky);
  gl.uniform3fv(gl.getUniformLocation(sky, 'uSunColor'), SUN_COLOR);
  gl.useProgram(rider);
  gl.uniform3fv(gl.getUniformLocation(rider, 'uSunColor'), SUN_COLOR);
  gl.uniform3fv(gl.getUniformLocation(rider, 'uPaper'), PAPER);
  gl.uniform1i(gl.getUniformLocation(rider, 'uAtlas'), 0);
  gl.uniform1i(gl.getUniformLocation(rider, 'uMask'), 1);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // ---------- motion ----------

  let time = 0;
  let phase = 0.6; // of the stride, in radians
  let speed = 1;
  let amplitude = 1;
  let galloping = false;
  let gallop = 0;
  let boost = 0;
  let rearClock = 0;
  let rearing = 0;

  /** World matrices of the bones, [a b c d e f] each. */
  const bones = new Float32Array(BONE_COUNT * 6);

  /** Turns bone `i` by `angle` about its pivot, then moves it by (tx, ty), on top of `parent`. */
  const placeBone = (i: number, angle: number, tx: number, ty: number, parent: ArrayLike<number>) => {
    const { x, y } = BONES[i];
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const e = x - c * x + s * y + tx;
    const f = y - s * x - c * y + ty;
    const [pa, pb, pc, pd, pe, pf] = Array.from(parent);
    bones.set(
      [
        pa * c + pc * s,
        pb * c + pd * s,
        pc * c - pa * s,
        pd * c - pb * s,
        pa * e + pc * f + pe,
        pb * e + pd * f + pf,
      ],
      i * 6
    );
  };

  const pose = () => {
    const { sin } = Math;
    const k = amplitude * (1 + 0.07 * sin(time * 0.37) + 0.04 * sin(time * 0.91));
    const up = rearing * rearing * (3 - 2 * rearing);
    // Rearing turns everything about the hind hoof.
    const c = Math.cos(-11 * DEG * up);
    const s = sin(-11 * DEG * up);
    const hoofX = 318;
    const hoofY = 1290;
    const root = [
      c,
      s,
      -s,
      c,
      hoofX - c * hoofX + s * hoofY,
      hoofY - s * hoofX - c * hoofY - 14 * up,
    ];
    // The nose dips as the forelegs land; the body is highest in the moment of suspension.
    placeBone(0, k * 2.4 * DEG * sin(phase) * (1 - up), 0, -k * 11 * sin(phase + 2.85) * (1 - up), root);
    const hind = phase + 4.71; // the hind leg reaches forward as the phase wraps
    const turns = [
      k * 1.3 * sin(phase - 0.5) - 3 * up,
      k * 1.8 * sin(phase - 1.4) - 2 * up,
      -k * 3.2 * sin(phase) - 6 * up,
      -k * 12 * sin(phase + 1.3) - 16 * up,
      k * 17 * sin(phase + 4.14) + 22 * up,
      -k * 11 * sin(phase + 1.9) - 12 * up,
      k * 16 * sin(phase + 4.74) + 18 * up,
      k * 5 * sin(hind) + 4 * up,
      -k * 3.6 * sin(hind) + k * 2 * sin(hind + 1.1) - 3 * up,
    ];
    turns.forEach((degrees, n) => {
      const bone = n + 1;
      const parent = BONES[bone].parent * 6;
      const lift = bone === 1 ? k * 4 * sin(phase + 2.35) : 0;
      placeBone(bone, degrees * DEG, 0, lift, bones.subarray(parent, parent + 6));
    });
  };

  /** Where a point of the painting is now, written to `out` at `o`. */
  const moved = [0, 0];
  const deform = (
    x: number,
    y: number,
    waveWeights: ArrayLike<number>,
    w0: number,
    boneWeights: ArrayLike<number>,
    b0: number,
    out: { [i: number]: number },
    o: number
  ) => {
    const strength = amplitude * (1 + 0.35 * gallop + 0.5 * rearing);
    for (let w = 0; w < WAVE_COUNT; w++) {
      const weight = waveWeights[w0 + w];
      if (weight <= 0.001) continue;
      const wave = WAVES[w];
      const along = (x - wave.x) * wave.dx + (y - wave.y) * wave.dy;
      if (along <= 0) continue;
      const grow = Math.pow(Math.min(1, along / wave.reach), 1.3) * wave.amp * strength * weight;
      const angle = (TAU * along) / wave.length - 2 * phase + wave.phase;
      const across = Math.sin(angle) + 0.28 * Math.sin(angle * 2.3 - phase * 1.7);
      const stretch = 0.22 * Math.cos(angle);
      x += (-wave.dy * across + wave.dx * stretch) * grow;
      y += (wave.dx * across + wave.dy * stretch) * grow;
    }
    let outX = 0;
    let outY = 0;
    for (let b = 0; b < BONE_COUNT; b++) {
      const weight = boneWeights[b0 + b];
      if (weight <= 0.0005) continue;
      const m = b * 6;
      outX += weight * (bones[m] * x + bones[m + 2] * y + bones[m + 4]);
      outY += weight * (bones[m + 1] * x + bones[m + 3] * y + bones[m + 5]);
    }
    out[o] = outX;
    out[o + 1] = outY;
  };

  // ---------- flecks of ink and dust ----------

  let particles: Particle[] = [];
  const owed = { cape: 0, tail: 0, streamers: 0 };
  let lastHoof = 0;
  const pointBones = new Array<number>(BONE_COUNT).fill(0);

  const spawn = (from: keyof typeof EMITTERS, count: number, dust = false) => {
    const { random } = Math;
    const points = EMITTERS[from];
    for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
      const point = points[Math.floor(random() * points.length)];
      const x = point[0] + (random() - 0.5) * 14;
      const y = point[1] + (random() - 0.5) * 14;
      skinWeights(x, y, pointBones);
      deform(x, y, WAVES.map((_, w) => waveWeight(w, x, y)), 0, pointBones, 0, moved, 0);
      const start = { x: moved[0], y: moved[1], life: 0, dust, seed: random() };
      particles.push(
        dust
          ? {
              ...start,
              vx: -(30 + random() * 50),
              vy: -(8 + random() * 20),
              max: 1.1 + random() * 0.8,
              size: 26 + random() * 30,
              opacity: 0.22,
            }
          : {
              ...start,
              vx: -(110 + random() * 150) * (1 + gallop * 0.6),
              vy: (random() - 0.55) * 70,
              max: 0.7 + random() * 0.9,
              size: 3 + random() * random() * 9,
              opacity: 0.9,
            }
      );
    }
  };

  const stepParticles = (dt: number) => {
    const rate = dt * (1 + gallop * 1.6 + boost * 2);
    owed.cape += 5.5 * rate;
    owed.tail += 4.5 * rate;
    owed.streamers += 1.6 * rate;
    for (const from of ['cape', 'tail', 'streamers'] as const) {
      spawn(from, Math.floor(owed[from]));
      owed[from] %= 1;
    }
    // The hind hoof lands just after the phase wraps.
    const hoof = Math.sin(phase - 0.15);
    if (lastHoof < 0 && hoof >= 0 && rearing < 0.5) {
      spawn('hindHoof', 3 + Math.floor(Math.random() * 3), true);
      spawn('forehooves', 1 + Math.floor(Math.random() * 2));
    }
    lastHoof = hoof;
    for (const p of particles) {
      p.life += dt;
      const drag = Math.exp(-(p.dust ? 0.6 : 1.4) * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + (p.dust ? -6 : 90) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    particles = particles.filter((p) => p.life < p.max);
  };

  const attribute = (location: number, buffer: WebGLBuffer | null, size: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };

  return {
    step(dt) {
      time += dt;
      speed = approach(speed, (galloping ? 1.6 : 1) + boost * 0.5, 3.2, dt);
      amplitude = approach(amplitude, galloping ? 1.22 : 1, 3.2, dt);
      gallop = approach(gallop, galloping ? 1 : 0, 3, dt);
      boost = approach(boost, 0, 2.2, dt);
      rearClock = Math.max(0, rearClock - dt);
      const rearTo = rearClock > 0.55 ? 1 : 0;
      rearing = approach(rearing, rearTo, rearTo > rearing ? 7 : 3.2, dt);
      phase += ((dt * TAU) / STRIDE) * speed * (1 - 0.75 * rearing);
      pose();
      stepParticles(dt);
    },

    draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round(canvas.clientHeight * dpr);
      if (!width || !height) return false;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      // Centred, standing on the bottom edge.
      const scale = Math.min((height * FIT) / HEIGHT, (width * 1.12) / WIDTH);
      const left = (width - WIDTH * scale) / 2;
      const top = height - HEIGHT * scale;
      const sun = [SUN[0] * scale + left, SUN[1] * scale + top, SUN[2] * scale] as const;

      gl.viewport(0, 0, width, height);
      gl.disable(gl.BLEND);
      gl.useProgram(sky);
      gl.uniform2f(uniforms.skyRes, width, height);
      gl.uniform3f(uniforms.skySun, ...sun);
      gl.uniform4f(
        uniforms.skyHaze,
        HAZE[0] * scale + left,
        HAZE[1] * scale + top,
        HAZE[2] * scale,
        HAZE[3]
      );
      gl.uniform1f(uniforms.skyDpr, dpr);
      attribute(at.skyPos, skyBuffer, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(at.skyPos);

      pose();
      for (let v = 0; v < VERTICES; v++) {
        deform(
          mesh.rest[v * 2],
          mesh.rest[v * 2 + 1],
          mesh.waveWeights,
          v * WAVE_COUNT,
          mesh.boneWeights,
          v * BONE_COUNT,
          positions,
          v * 2
        );
      }
      gl.enable(gl.BLEND);
      gl.useProgram(rider);
      gl.uniform3f(uniforms.riderView, scale, left, top);
      gl.uniform2f(uniforms.riderRes, width, height);
      gl.uniform2f(uniforms.riderResolution, width, height);
      gl.uniform3f(uniforms.riderSun, ...sun);
      attribute(at.riderUv, uvBuffer, 2);
      attribute(at.riderPos, positionBuffer, 2);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(at.riderUv);
      gl.disableVertexAttribArray(at.riderPos);

      if (!particles.length) return true;
      particles.forEach((p, i) => {
        const t = p.life / p.max;
        const fade = p.dust ? Math.sin(Math.PI * t) : (1 - t) * Math.min(1, p.life * 12);
        fleckPositions.set([p.x, p.y], i * 2);
        fleckData.set(
          [
            p.size * (p.dust ? 0.7 + 0.6 * t : 1 - 0.45 * t),
            p.opacity * fade,
            p.seed,
            p.dust ? 1 : 0,
          ],
          i * 4
        );
      });
      gl.useProgram(flecks);
      gl.uniform3f(uniforms.fleckView, scale, left, top);
      gl.uniform2f(uniforms.fleckRes, width, height);
      attribute(at.fleckPos, fleckPositionBuffer, 2);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fleckPositions);
      attribute(at.fleckData, fleckDataBuffer, 4);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fleckData);
      gl.drawArrays(gl.POINTS, 0, particles.length);
      gl.disableVertexAttribArray(at.fleckPos);
      gl.disableVertexAttribArray(at.fleckData);
      return true;
    },

    setGallop(on) {
      galloping = on;
    },
    burst() {
      boost = Math.min(1.4, boost + 0.35);
      pose();
      spawn('cape', 3);
      spawn('tail', 2);
    },
    rear() {
      rearClock = 1.35;
    },
    dispose,
  };
}
