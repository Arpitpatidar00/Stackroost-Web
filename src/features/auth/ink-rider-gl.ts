/**
 * The sign-in painting (public/signin-rider.jpg), animated in WebGL from its own pixels: no
 * stroke is redrawn, the painting's strokes are moved. The horse gallops (the body lifts and
 * rocks about the hind hoof, the forelegs paddle from the knees, the hind legs swing from the
 * hip), the cloak, the hat's trail, the mane and the tail ripple in the wind, dust kicks up where
 * the hind hoof lands and flecks of ink fly off behind. The sun stays where it is.
 *
 * Every position below is a pixel of the painting (896 × 1344, y down). With `motion` at 0 the
 * frame is the painting as painted, with the sun laid over it exactly as the static fallback lays
 * it (multiply, 90%), so the canvas can replace the <img> without a visible change.
 */

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;
uniform sampler2D uPainting;
uniform float uTime;   // seconds
uniform float uMotion; // 0: the painting as painted, 1: full movement

const vec2 SIZE = vec2(896.0, 1344.0);
const vec3 INK = vec3(0.078, 0.071, 0.082);
const vec3 EMBER = vec3(0.886, 0.376, 0.059);
const vec3 DUST = vec3(0.70, 0.66, 0.59);
const float TAU = 6.2831853;
const float STRIDE = 0.84; // seconds per gallop stride

// Past an edge the edge carries on: plain paper, or the background bands running off the sheet.
// (Sampled unconditionally: a branch around texture2D breaks its mip selection.)
vec3 paint(vec2 x) {
  return texture2D(uPainting, clamp(x / SIZE, 0.0, 1.0)).rgb;
}

// Rotates v by a radians, clockwise on screen (y points down).
vec2 rot(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// 1 between a and b, easing to 0 over soft on each side.
float band(float v, float a, float b, float soft) {
  return smoothstep(a - soft, a + soft, v) * (1.0 - smoothstep(b - soft, b + soft, v));
}

// A lower foreleg (knee → fetlock → hoof) swings from the knee. The swing fades in below the knee
// and out with distance from the leg, so the leg bends at the joint and nothing tears.
vec2 swingLeg(vec2 q, vec2 knee, vec2 fetlock, vec2 hoof, float reach, float angle) {
  float d = min(segDist(q, knee, fetlock), segDist(q, fetlock, hoof));
  float along = dot(q - knee, normalize(fetlock - knee));
  float w = (1.0 - smoothstep(30.0, reach, d)) * smoothstep(0.0, 45.0, along);
  return knee + rot(q - knee, angle * w);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// A fleck of ink thrown off behind the rider, falling a little as it flies.
float fleck(vec2 p, vec2 from, vec2 travel, float radius, float life, float offset) {
  float a = fract(uTime / life + offset);
  vec2 at = from + travel * a + vec2(0.0, 36.0) * a * a;
  float r = radius * (1.0 - 0.5 * a);
  return (1.0 - smoothstep(r - 0.8, r + 0.8, length(p - at)))
       * smoothstep(0.0, 0.1, a) * (1.0 - smoothstep(0.55, 1.0, a));
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * SIZE;
  float t = uTime;
  float m = uMotion;
  float ph = t * TAU / STRIDE;

  // The horse and rider lift off the ground, rock about the hind hoof and surge; the ground stays.
  float lift = 14.0 * m * (0.5 - 0.5 * cos(ph + 0.45 * sin(ph)));
  float pitch = radians(1.1) * m * sin(ph - 0.9);
  vec2 shift = vec2(4.0 * m * sin(ph + 0.6), -lift);
  vec2 hoofDown = vec2(330.0, 1250.0);
  vec2 body = hoofDown + rot(p - shift - hoofDown, -pitch);
  vec2 q = mix(p, body, 1.0 - smoothstep(1175.0, 1262.0, p.y));

  // Wind: the cloak streaks flap from the shoulder out to their tips.
  float wCloak = (1.0 - smoothstep(215.0, 338.0, q.x)) * band(q.y, 185.0, 500.0, 25.0);
  float u = 338.0 - q.x;
  q -= vec2(sin(t * 4.6 + u * 0.012) * 5.0,
            sin(u * 0.035 - t * 9.0) * 7.0 + sin(u * 0.061 - t * 13.0 + 2.1) * 4.0) * wCloak * m;

  // The streaks trailing off the hat.
  float wHat = (1.0 - smoothstep(300.0, 385.0, q.x)) * (1.0 - smoothstep(95.0, 135.0, q.y));
  q.y -= sin((385.0 - q.x) * 0.05 - t * 10.0) * 5.0 * wHat * m;

  // The mane.
  float wMane = band(q.x, 470.0, 635.0, 18.0) * band(q.y, 190.0, 330.0, 18.0);
  q += vec2(sin(q.y * 0.06 - t * 9.0), cos(q.x * 0.05 - t * 8.0)) * 2.5 * wMane * m;

  // The tail: waves run from the root to the tips (the rider's boot stays still).
  vec2 tailRoot = vec2(272.0, 742.0);
  vec2 tailDir = normalize(vec2(-150.0, 255.0));
  vec2 tailN = vec2(-tailDir.y, tailDir.x);
  float s = dot(q - tailRoot, tailDir);
  float wTail = smoothstep(20.0, 200.0, s) * (1.0 - smoothstep(330.0, 390.0, s))
              * band(dot(q - tailRoot, tailN), -75.0, 150.0, 25.0)
              * (1.0 - smoothstep(215.0, 245.0, q.x) * (1.0 - smoothstep(835.0, 865.0, q.y)));
  float wave = sin(s * 0.024 - t * 7.0) * 0.7 + sin(s * 0.047 - t * 11.0 + 1.3) * 0.3;
  q -= tailN * wave * 9.0 * wTail * m;

  // The hind legs swing from the hip; the hoof on the ground stays planted.
  vec2 hip = vec2(300.0, 840.0);
  float wHind = (1.0 - smoothstep(38.0, 85.0, segDist(q, hip, vec2(330.0, 1290.0))))
              * smoothstep(880.0, 1000.0, q.y) * (1.0 - smoothstep(1200.0, 1250.0, q.y));
  q = hip + rot(q - hip, radians(3.5) * m * sin(ph + 2.4) * wHind);
  vec2 farHip = vec2(430.0, 900.0);
  float wFar = 1.0 - smoothstep(30.0, 70.0, segDist(q, vec2(455.0, 1060.0), vec2(465.0, 1170.0)));
  q = farHip + rot(q - farHip, radians(6.0) * m * sin(ph + 1.2) * wFar);

  // The forelegs paddle from the knees, each reaching forward and folding back in turn.
  q = swingLeg(q, vec2(597.0, 893.0), vec2(566.0, 964.0), vec2(530.0, 1015.0), 95.0,
               m * (radians(5.0) + radians(10.0) * sin(ph - 0.9)));
  q = swingLeg(q, vec2(502.0, 866.0), vec2(494.0, 948.0), vec2(408.0, 990.0), 70.0,
               m * (radians(7.0) + radians(12.0) * sin(ph + 0.4)));

  vec3 c = paint(q);

  // The sun, behind everything.
  float sun = 1.0 - smoothstep(120.0, 122.0, length(p - vec2(694.0, 282.0)));
  c *= mix(vec3(1.0), EMBER, 0.9 * sun);

  // Dust where the hind hoof lands, once a stride, drifting back.
  float age = fract(t / STRIDE);
  vec2 puff = vec2(345.0, 1262.0) + vec2(-80.0, -24.0) * age;
  float r = 16.0 + 46.0 * age;
  float grain = noise(p * 0.09) * 0.6 + noise(p * 0.21) * 0.4;
  float dust = (1.0 - smoothstep(r * 0.4, r, length((p - puff) / vec2(1.0, 0.55))))
             * grain * (1.0 - age) * (1.0 - age) * 0.85 * m;
  c = mix(c, DUST, clamp(dust, 0.0, 1.0));

  // Ink thrown off the cloak, the tail and the hat.
  float ink = fleck(p, vec2(135.0, 340.0), vec2(-120.0, -30.0), 5.0, 2.4, 0.0)
            + fleck(p, vec2(120.0, 405.0), vec2(-110.0, 20.0), 4.0, 2.0, 0.35)
            + fleck(p, vec2(200.0, 245.0), vec2(-130.0, -60.0), 4.0, 2.8, 0.6)
            + fleck(p, vec2(150.0, 985.0), vec2(-100.0, 35.0), 5.0, 2.2, 0.15)
            + fleck(p, vec2(100.0, 925.0), vec2(-80.0, -10.0), 3.5, 1.9, 0.75)
            + fleck(p, vec2(250.0, 40.0), vec2(-120.0, -30.0), 3.5, 2.6, 0.45);
  c = mix(c, INK, clamp(ink, 0.0, 1.0) * 0.85 * m);

  gl_FragColor = vec4(c, 1.0);
}
`;

export interface InkRiderRenderer {
  /**
   * Draws the frame at `time` seconds; `motion` (0 → 1) scales every movement. Returns false,
   * drawing nothing, while the canvas has no size (it is hidden).
   */
  draw(time: number, motion: number): boolean;
  dispose(): void;
}

type GL = WebGLRenderingContext | WebGL2RenderingContext;

function compile(gl: GL, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

/**
 * Sets up WebGL for the painting, or returns null where it can't: no WebGL, or the painting didn't
 * upload (drawing it would show a black sheet). Null leaves the still painting in place.
 */
export function createInkRiderRenderer(
  canvas: HTMLCanvasElement,
  painting: TexImageSource
): InkRiderRenderer | null {
  const attributes: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  };
  const gl2 = canvas.getContext('webgl2', attributes);
  const gl: GL | null = gl2 ?? canvas.getContext('webgl', attributes);
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  const quad = gl.createBuffer();
  const texture = gl.createTexture();
  const release = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(quad);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
  };
  const fail = () => {
    release();
    return null;
  };
  if (!vertex || !fragment || !program || !quad || !texture) return fail();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, painting);
  if (gl.getError() !== gl.NO_ERROR) return fail();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // WebGL 1 can't mipmap an 896 × 1344 texture; WebGL 2 can, which keeps a small canvas crisp.
  if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR
  );
  gl.uniform1i(gl.getUniformLocation(program, 'uPainting'), 0);
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uMotion = gl.getUniformLocation(program, 'uMotion');

  return {
    draw(time, motion) {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (!width || !height) return false;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uMotion, motion);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    },
    dispose: release,
  };
}
