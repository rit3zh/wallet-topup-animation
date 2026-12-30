const lerp = <T extends number>(from: T, to: T, t: T) => {
  "worklet";
  return from + (to - from) * t;
};

const smoothstep = <T extends number>(from: T, to: T, x: T) => {
  "worklet";
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export { lerp, smoothstep };
