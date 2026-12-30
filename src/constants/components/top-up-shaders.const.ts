import { toOklabVec3 } from "@/components/top-up/utils/oklab.util";
import { CONTINUE_BUTTON_PRESS_SHRINK } from "./continue-button.const";
import { STATUS_ROW_HEIGHT, STATUS_ROWS } from "./top-up.const";

const WAVE_SHADER = /*glsl*/ `
struct Uniforms {
  res: vec2f,
  aspect: f32,
  time: f32,
  wave: vec4f,
  focus: vec4f,
  light: vec4f,
  ui: vec4f,
  button: vec4f,
  label: vec4f,
  detail: vec4f,
  bg: vec4f,
  press: vec4f,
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

fn defocus(distance: f32, softness: f32) -> f32 {
  let x = distance / (softness * 1.41421356);
  let a = abs(x);
  let d = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  let tail = 0.5 / (d * d * d * d);
  return select(1.0 - tail, tail, x > 0.0);
}

fn flow(p: vec2f) -> vec2f {
  let t = u.time;
  let a = vec2f(sin(p.y * 4.3 + t * 0.9), sin(p.x * 3.7 - t * 1.1 + 1.3));
  let b = vec2f(
    sin(p.y * 7.9 - t * 1.3 + a.y * 1.5),
    sin(p.x * 7.1 + t * 1.2 + a.x * 1.5 + 0.6)
  );
  return a * 0.8 + b * 0.2;
}

struct Crest { distance: f32, normal: vec2f };

fn crestAt(p: vec2f) -> Crest {
  let q = (p - u.wave.xy) / u.wave.zw;
  let d = max(length(q), 1e-4);
  let slope = q / u.wave.zw / d;
  return Crest((d - 1.0) / length(slope), normalize(slope));
}

fn refracted(p: vec2f, current: vec2f) -> vec2f {
  let crest = crestAt(p);
  let near = exp(-pow((crest.distance - 0.06) / 0.20, 2.0)) * u.light.x;
  return p + (current * 0.7 - crest.normal) * near * u.focus.w;
}

fn silk(p: vec2f) -> f32 {
  let t = u.time;
  let e = (p - u.wave.xy) / u.wave.zw;
  let x = e.x / (1.25 - 0.35 * e.y) + 0.16 * sin(e.y * 2.1 + t * 0.55);
  let wide = 0.5 + 0.5 * sin(x * 9.0 + t * 0.50 + 0.9 * sin(e.y * 1.6 - t * 0.4));
  let fine = 0.5 + 0.5 * sin(x * 15.5 - t * 0.65 + 1.4 * sin(e.y * 1.3 + t * 0.3));
  return smoothstep(0.0, 1.0, wide * 0.68 + fine * 0.32);
}

fn coverage(p: vec2f, fold: f32) -> f32 {
  let crest = crestAt(p);
  let n = crest.normal;
  let t = u.time;
  let swell = 0.027 * sin(p.x * 3.1 - t * 1.45) + 0.011 * sin(p.x * 5.7 + t * 0.9 + 1.7)
    + 0.024 * (fold - 0.5);
  let softness = length(n * u.focus.xy);
  return defocus(crest.distance - swell * (0.5 - 0.5 * n.y), softness);
}

struct Mix { sum: vec3f, weight: f32 };

fn blend(m: ptr<function, Mix>, e: vec2f, at: vec2f, reach: f32, pull: f32, color: vec3f) {
  let d = e - at;
  let w = pull * exp(-dot(d, d) / (2.0 * reach * reach));
  (*m).sum += color * w;
  (*m).weight += w;
}

fn colorAt(p: vec2f, fold: f32) -> vec3f {
  let t = u.time;
  let e = (p - u.wave.xy) / u.wave.zw;
  let a = 0.10 * vec2f(sin(t * 0.83), cos(t * 0.66));
  let b = 0.11 * vec2f(cos(t * 0.59 + 1.0), sin(t * 0.75));
  var m = Mix(vec3f(0.0), 1e-5);
  let charge = u.light.y;
  blend(&m, e, vec2f(-0.83, -0.84) + a * 0.4, 0.28, 1.9, mix(${toOklabVec3("#6010C4")}, ${toOklabVec3("#5A10B4")}, charge));
  blend(&m, e, vec2f(-0.92, 0.02) - a * 0.4, 0.25, 1.4, mix(${toOklabVec3("#5F20BC")}, ${toOklabVec3("#5D1CA8")}, charge));
  blend(&m, e, vec2f(-0.74, 0.79) - a * 0.4, 0.30, 1.8, mix(${toOklabVec3("#6A1BC7")}, ${toOklabVec3("#7212D8")}, charge));
  blend(&m, e, vec2f(-0.2, -0.51) + b, 0.25, 1.1, mix(${toOklabVec3("#E37CB5")}, ${toOklabVec3("#F6CFE7")}, charge));
  blend(&m, e, vec2f(-0.1, -0.14) + a, 0.31, 1.2, mix(${toOklabVec3("#F6C1EC")}, ${toOklabVec3("#F2B9F5")}, charge));
  blend(&m, e, vec2f(-0.12, 0.64) + b, 0.29, 0.9, mix(${toOklabVec3("#E3A6E6")}, ${toOklabVec3("#F1A8F0")}, charge));
  blend(&m, e, vec2f(0.19, -0.92) + a, 0.27, 1.1, mix(${toOklabVec3("#EA8C2C")}, ${toOklabVec3("#FFD6A8")}, charge));
  blend(&m, e, vec2f(0.7, -0.55) + b, 0.30, 1.1, mix(${toOklabVec3("#DF923E")}, ${toOklabVec3("#FFDAAE")}, charge));
  blend(&m, e, vec2f(0.46, 0.09) - a, 0.30, 0.9, mix(${toOklabVec3("#DFBC98")}, ${toOklabVec3("#EDBE74")}, charge));
  blend(&m, e, vec2f(0.59, 0.81) - b, 0.31, 1.1, mix(${toOklabVec3("#EDB877")}, ${toOklabVec3("#E8BA72")}, charge));
  var c = m.sum / m.weight;
  c.x += 0.050 * (fold - 0.5);
  c = vec3f(c.x, c.yz * (1.05 - 0.10 * fold));

  let heart = defocus(
    length(e - mix(vec2f(0.08, 0.19), vec2f(0.0, 0.08), charge)) - mix(0.17, 0.64, charge),
    mix(0.28, 0.16, charge)
  );
  var white = mix(${toOklabVec3("#FFF4FC")}, ${toOklabVec3("#DCF6EC")}, u.light.z);
  white.x += 0.16 * u.light.z * (1.0 - u.light.z);
  c = mix(c, white, heart * mix(0.36, 0.97, charge) * mix(0.70, 1.0, fold) * u.focus.z);
  c = mix(c, ${toOklabVec3("#C9F0DF")}, 0.42 * u.light.z * smoothstep(0.36, 0.0, p.y));
  c.y += 0.030 * smoothstep(0.15, 0.75, -e.x) * heart * (1.0 - heart) * 4.0;
  return labToDisplay(c);
}

fn sdButton(p: vec2f) -> f32 {
  let r = min(u.button.z, u.button.w);
  let q = abs(p - u.button.xy) - u.button.zw + r;
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn interfaceAt(p: vec2f, light: f32) -> vec3f {
  let center = vec2f(0.5, u.aspect * 0.5);
  let whole = (p - center) / u.ui.x + center;
  let near = 1.0 - smoothstep(0.05, 0.09, sdButton(whole));
  let shrink = 1.0 - ${CONTINUE_BUTTON_PRESS_SHRINK} * u.press.x * near;
  let at = u.button.xy + (whole - u.button.xy) / shrink;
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
  let edge = sdButton(at);
  let isButton = 1.0 - smoothstep(0.05, 0.09, edge);
  let pill = mix(u.bg.rgb, vec3f(0.98), defocus(edge, 0.004 + 0.007 * l));
  c = mix(c, pill, isButton * smoothstep(0.15, 0.9, l));
  c = mix(c, u.bg.rgb + (c - u.bg.rgb) * 0.9, u.press.x * isButton);
  let kept = 1.0 - u.light.w * smoothstep(-0.30, 0.10, p.y - u.wave.y);
  return (c - u.bg.rgb) * mix(u.ui.z * (1.0 - light), u.ui.w, isButton) * kept;
}

fn typeAt(x: f32, y: f32, row: f32, blur: f32) -> f32 {
  let half_row = ${STATUS_ROW_HEIGHT / 2}.0;
  if (abs(y) >= half_row) { return 0.0; }
  let v = (row * ${STATUS_ROW_HEIGHT}.0 + half_row + y) / ${STATUS_ROWS * STATUS_ROW_HEIGHT}.0;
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

  let run = fract(u.time / 2.4) * 1.8 - 0.4;
  let shine = exp(-pow((p.x - run) / 0.13, 2.0));
  var ink = typeAt(p.x, y, 0.0, leaving) * (1.0 - leaving) * (0.62 + 0.38 * shine);
  ink += typeAt(p.x, y, 1.0, 1.0 - arriving) * arriving;
  let late = smoothstep(0.40, 1.0, done);
  ink += typeAt(p.x, y - u.detail.y - (1.0 - late) * 4.0, 2.0, 1.0 - late) * late * 0.50;

  let q = vec2f((p.x - u.detail.z) * pt, y);
  let ring = 1.0 - smoothstep(0.55, 1.25, abs(length(q) - 7.6));
  let turn = fract((atan2(q.y, q.x) - u.time * 5.4) / TAU);
  ink += ring * (0.16 + 0.84 * pow(turn, 2.4)) * (1.0 - leaving);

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

  let current = flow(p);
  let bent = p + current * u.focus.w;
  let seen = refracted(p, current);

  var col = u.bg.rgb;
  let fold = silk(bent);
  let light = coverage(bent, fold) * u.light.x;
  if (light > 0.0005) {
    col = mix(col, colorAt(bent + current * u.focus.w, fold), light);
  }
  let ui = interfaceAt(seen, light);
  col += ui * mix(vec3f(1.0), (1.0 - col) / (1.0 - u.bg.rgb), light);
  col = mix(col, vec3f(1.0), labelAt(seen) * u.label.y);

  let cell = frag.xy + fract(u.time) * 61.0;
  let noise = hash21(cell) + hash21(cell + 113.0) - 1.0;
  return vec4f(col + noise / 255.0, 1.0);
}
`;

export { WAVE_SHADER };
