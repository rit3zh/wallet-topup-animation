/**
 * A wave of light: one soft shape, wider than the screen and far out of focus,
 * that rests on the bottom edge and then crosses to the top.
 *
 * Space: x runs 0 → 1 across the screen and y runs 0 → height / width down it,
 * so one unit is the screen's width on both axes and a circle stays a circle.
 *
 * Everything is composited on display values, not on linear light: that is what
 * lets the colors stay saturated, and clean, all the way into the dark.
 */
export const UNIFORM_FLOATS = 36;

/** Rows of the type texture, in points: pending, done, detail. */
export const TYPE_ROWS = 3;
export const TYPE_ROW_HEIGHT = 48;

/** A hex color as a WGSL OKLab constant: blends between hues do not go grey. */
const lab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const channels = [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
  return `vec3f(${channels.map((c) => c.toFixed(5)).join(", ")})`;
};

export const waveShader = /* wgsl */ `
struct Uniforms {
  res: vec2f,       // drawable size, in pixels
  aspect: f32,      // height / width
  time: f32,        // seconds
  wave: vec4f,      // center.xy, radius.xy
  focus: vec4f,     // softness.xy, how white the light may be, unused
  light: vec4f,     // opacity, charge, arrival, launched
  ui: vec4f,        // scale, blur level, opacity, opacity of the button
  button: vec4f,    // center.xy, half size.xy
  label: vec4f,     // center y, opacity, leaving, arriving
  detail: vec4f,    // done, offset (points), pending icon x, done icon x
  bg: vec4f,        // screen color, points per unit
};

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var ui0: texture_2d<f32>;
@group(0) @binding(3) var ui1: texture_2d<f32>;
@group(0) @binding(4) var ui2: texture_2d<f32>;
@group(0) @binding(5) var ui3: texture_2d<f32>;
@group(0) @binding(6) var typeface: texture_2d<f32>;

const TAU = 6.2831853;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  // One triangle that covers the screen
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}

fn hash21(p: vec2f) -> f32 {
  var q = fract(vec3f(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

fn labToDisplay(c: vec3f) -> vec3f {
  let l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  let m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  let s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  let k = vec3f(l * l * l, m * m * m, s * s * s);
  let rgb = vec3f(
    dot(k, vec3f(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(k, vec3f(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(k, vec3f(-0.0041960863, -0.7034186147, 1.7076147010))
  );
  return pow(clamp(rgb, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
}

// --- The wave ----------------------------------------------------------------

// How much of a solid shape is left at a distance from its edge once it has been
// blurred: what a gaussian blur gives, without blurring anything.
fn defocus(distance: f32, softness: f32) -> f32 {
  let x = distance / (softness * 1.41421356);
  let a = abs(x);
  let d = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  let tail = 0.5 / (d * d * d * d);
  return select(1.0 - tail, tail, x > 0.0);
}

fn coverage(p: vec2f) -> f32 {
  let q = (p - u.wave.xy) / u.wave.zw;
  let d = max(length(q), 1e-4);
  let slope = q / u.wave.zw / d;
  let n = normalize(slope);
  // A long, slow swell runs along the crest.
  let t = u.time;
  let swell = 0.027 * sin(p.x * 3.1 - t * 1.45) + 0.011 * sin(p.x * 5.7 + t * 0.9 + 1.7);
  // Out of focus by the same amount everywhere, and more along its own motion.
  let softness = length(n * u.focus.xy);
  return defocus((d - 1.0) / length(slope) - swell * (0.5 - 0.5 * n.y), softness);
}

struct Mix { sum: vec3f, weight: f32 };

fn blend(m: ptr<function, Mix>, e: vec2f, at: vec2f, reach: f32, pull: f32, color: vec3f) {
  let d = e - at;
  let w = pull * exp(-dot(d, d) / (2.0 * reach * reach));
  (*m).sum += color * w;
  (*m).weight += w;
}

// The colors of the disc: every point is a weighted average of all of them, so
// there is no seam to be found anywhere, only drift.
fn colorAt(p: vec2f) -> vec3f {
  let t = u.time;
  let e = (p - u.wave.xy) / u.wave.zw;
  let a = 0.10 * vec2f(sin(t * 0.83), cos(t * 0.66));
  let b = 0.11 * vec2f(cos(t * 0.59 + 1.0), sin(t * 0.75));
  var m = Mix(vec3f(0.0), 1e-5);
  let charge = u.light.y;
  // Violet on the left
  blend(&m, e, vec2f(-0.72, -0.52) + a * 0.4, 0.28, 1.9, ${lab("#5A14C4")});
  blend(&m, e, vec2f(-0.74, 0.02) - a * 0.4, 0.25, 1.4, ${lab("#7426D4")});
  blend(&m, e, vec2f(-0.70, 0.66) - a * 0.4, 0.30, 1.8, ${lab("#6A1AC8")});
  // Pink at its heart
  blend(&m, e, vec2f(-0.17, -0.66) + b, 0.25, 1.1, mix(${lab("#D96FB4")}, ${lab("#F0B8D2")}, charge * 0.7));
  blend(&m, e, vec2f(-0.14, -0.10) + a, 0.31, 1.2, ${lab("#F2A2DA")});
  blend(&m, e, vec2f(-0.12, 0.72) + b, 0.29, 0.9, ${lab("#E3A6E8")});
  // Orange on the right, which charging turns to peach
  blend(&m, e, vec2f(0.32, -0.86) + a, 0.27, 1.1, mix(${lab("#E58A24")}, ${lab("#F1C9A4")}, charge));
  blend(&m, e, vec2f(0.66, -0.48) + b, 0.30, 1.1, mix(${lab("#E88C28")}, ${lab("#F2C594")}, charge));
  blend(&m, e, vec2f(0.44, 0.12) - a, 0.30, 0.9, ${lab("#F5C6A8")});
  blend(&m, e, vec2f(0.60, 0.78) - b, 0.31, 1.1, ${lab("#EDB878")});
  var c = m.sum / m.weight;

  // The white. It is barely there while the light rests; charging opens it, and
  // it goes before the colors do.
  let heart = defocus(
    length(e - vec2f(0.09, 0.20 * (1.0 - charge))) - mix(0.16, 0.66, charge),
    mix(0.26, 0.18, charge)
  );
  // At the top of the screen it cools down.
  var white = mix(${lab("#FFF0F8")}, ${lab("#D6F5EA")}, u.light.z);
  // Halfway between pink and mint lies grey: go over it, not through it.
  white.x += 0.16 * u.light.z * (1.0 - u.light.z);
  c = mix(c, white, heart * mix(0.34, 0.96, charge) * u.focus.z);
  // Violet that pales leans blue to the eye: a little red keeps it lavender.
  c.y += 0.030 * smoothstep(0.15, 0.75, -e.x) * heart * (1.0 - heart) * 4.0;
  return labToDisplay(c);
}

// --- The interface -------------------------------------------------------------

fn sdButton(p: vec2f) -> f32 {
  let r = min(u.button.z, u.button.w);
  let q = abs(p - u.button.xy) - u.button.zw + r;
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

// The blurred copies are made once by Skia; walking between two neighbours reads
// as one continuous focus pull. Returns what the interface adds to the screen.
fn interfaceAt(p: vec2f, light: f32) -> vec3f {
  let center = vec2f(0.5, u.aspect * 0.5);
  let at = (p - center) / u.ui.x + center;
  let uv = at * vec2f(1.0, 1.0 / u.aspect);
  let l = clamp(u.ui.y, 0.0, 3.0);
  var a: vec3f;
  var b: vec3f;
  if (l < 1.0) {
    a = textureSampleLevel(ui0, samp, uv, 0.0).rgb;
    b = textureSampleLevel(ui1, samp, uv, 0.0).rgb;
  } else if (l < 2.0) {
    a = textureSampleLevel(ui1, samp, uv, 0.0).rgb;
    b = textureSampleLevel(ui2, samp, uv, 0.0).rgb;
  } else {
    a = textureSampleLevel(ui2, samp, uv, 0.0).rgb;
    b = textureSampleLevel(ui3, samp, uv, 0.0).rgb;
  }
  var c = mix(a, b, l - min(floor(l), 2.0));
  // The button stays, as a plain soft pill: its caption goes with the focus.
  let edge = sdButton(at);
  let isButton = 1.0 - smoothstep(0.05, 0.09, edge);
  let pill = mix(u.bg.rgb, vec3f(0.98), defocus(edge, 0.004 + 0.007 * l));
  c = mix(c, pill, isButton * smoothstep(0.15, 0.9, l));
  // The wave takes with it what it has crossed.
  let kept = 1.0 - u.light.w * smoothstep(-0.30, 0.10, p.y - u.wave.y);
  // The light is in front of everything but the button.
  return (c - u.bg.rgb) * mix(u.ui.z * (1.0 - light), u.ui.w, isButton) * kept;
}

// --- The status line -----------------------------------------------------------

// Red holds the type, green a blurred copy of it.
fn typeAt(x: f32, y: f32, row: f32, blur: f32) -> f32 {
  let half_row = ${TYPE_ROW_HEIGHT / 2}.0;
  if (abs(y) >= half_row) { return 0.0; }
  let v = (row * ${TYPE_ROW_HEIGHT}.0 + half_row + y) / ${TYPE_ROWS * TYPE_ROW_HEIGHT}.0;
  let c = textureSampleLevel(typeface, samp, vec2f(x, v), 0.0).rg;
  return mix(c.r, c.g, blur);
}

fn segment(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let ab = b - a;
  let h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * h);
}

fn labelAt(p: vec2f) -> f32 {
  let pt = u.bg.w;
  let y = (p.y - u.label.x) * pt;
  if (abs(y) > 64.0) { return 0.0; }
  let leaving = u.label.z;
  let arriving = u.label.w;
  let done = u.detail.x;

  // The sentences
  let run = fract(u.time / 2.4) * 1.8 - 0.4;
  let shine = exp(-pow((p.x - run) / 0.13, 2.0));
  var ink = typeAt(p.x, y, 0.0, leaving) * (1.0 - leaving) * (0.62 + 0.38 * shine);
  ink += typeAt(p.x, y, 1.0, 1.0 - arriving) * arriving;
  let late = smoothstep(0.40, 1.0, done);
  ink += typeAt(p.x, y - u.detail.y - (1.0 - late) * 4.0, 2.0, 1.0 - late) * late * 0.50;

  // The spinner: a comet on a faint track
  let q = vec2f((p.x - u.detail.z) * pt, y);
  let ring = 1.0 - smoothstep(0.55, 1.25, abs(length(q) - 7.6));
  let turn = fract((atan2(q.y, q.x) - u.time * 5.4) / TAU);
  ink += ring * (0.16 + 0.84 * pow(turn, 2.4)) * (1.0 - leaving);

  // The check, which draws itself inside its disc
  let k = vec2f((p.x - u.detail.w) * pt, y);
  let grow = 1.0 - pow(1.0 - clamp(done * 2.2, 0.0, 1.0), 3.0);
  let disc = 1.0 - smoothstep(-0.5, 0.5, length(k) - 9.4 * grow);
  let stroke = clamp((done - 0.28) * 2.4, 0.0, 1.0);
  let a = vec2f(-3.9, 0.3);
  let b = vec2f(-1.2, 3.0);
  let c = vec2f(4.0, -2.8);
  var check = segment(k, a, mix(a, b, clamp(stroke * 2.6, 0.0, 1.0)));
  check = min(check, segment(k, b, mix(b, c, clamp(stroke * 1.6 - 0.6, 0.0, 1.0))) + select(100.0, 0.0, stroke > 0.38));
  let cut = (1.0 - smoothstep(0.55, 1.25, check)) * step(0.001, stroke);
  ink += disc * (1.0 - cut) * arriving;
  return clamp(ink, 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) frag: vec4f) -> @location(0) vec4f {
  let p = frag.xy / u.res.x;

  var col = u.bg.rgb;
  let light = coverage(p) * u.light.x;
  if (light > 0.0005) {
    col = mix(col, colorAt(p), light);
  }
  let ui = interfaceAt(p, light);
  col += ui * mix(vec3f(1.0), (1.0 - col) / (1.0 - u.bg.rgb), light);
  col = mix(col, vec3f(1.0), labelAt(p) * u.label.y);

  // Not a texture: just enough noise for eight bits to hold gradients this long.
  let cell = frag.xy + fract(u.time) * 61.0;
  let noise = hash21(cell) + hash21(cell + 113.0) - 1.0;
  return vec4f(col + noise / 255.0, 1.0);
}
`;
