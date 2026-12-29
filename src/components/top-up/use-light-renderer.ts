import {
  type ComponentRef,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { PixelRatio, type View } from "react-native";
import {
  type SharedValue,
  useFrameCallback,
  useSharedValue,
} from "react-native-reanimated";
import {
  FilterMode,
  MipmapMode,
  Skia,
  type SkImage,
  TileMode,
  useGPU,
} from "react-native-skia";
import { importDevice } from "react-native-webgpu";

import { backgroundRGB } from "./constants";
import {
  TYPE_ROW_HEIGHT,
  TYPE_ROWS,
  UNIFORM_FLOATS,
  waveShader,
} from "./shaders";
import { drawType, iconCenters } from "./type-texture";
import type { TopUpTimeline } from "./use-top-up-timeline";

/** A rectangle in points: center and half size. */
export type Box = { x: number; y: number; halfWidth: number; halfHeight: number };

type Options = {
  width: number;
  height: number;
  /** The view that recedes behind the light. */
  source: RefObject<ComponentRef<typeof View> | null>;
  button: SharedValue<Box>;
  timeline: TopUpTimeline;
};

const FORMAT: GPUTextureFormat = "rgba8unorm";

/** Each blurred copy is made from the one before: [downscale, sigma in points]. */
const BLURS = [
  [2, 2.5],
  [4, 6],
  [8, 14],
] as const;

const lerp = (a: number, b: number, t: number) => {
  "worklet";
  return a + (b - a) * t;
};

const smoothstep = (from: number, to: number, x: number) => {
  "worklet";
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const createResources = (width: number, height: number) => {
  const ratio = PixelRatio.get();
  const w = Math.round(width * ratio);
  const h = Math.round(height * ratio);
  // Skia's own device: what WebGPU renders here, Skia draws without a copy,
  // and the other way around.
  const device = importDevice(Skia.getNativeDevice());

  const createTexture = (scale: number, extraUsage = 0, tall = h) =>
    device.createTexture({
      size: [Math.ceil(w / scale), Math.ceil(tall / scale)],
      format: FORMAT,
      usage:
        GPUTextureUsage.RENDER_ATTACHMENT |
        GPUTextureUsage.TEXTURE_BINDING |
        extraUsage,
    });

  const snapshot = createTexture(1, GPUTextureUsage.COPY_DST);
  const blurs = BLURS.map(([scale]) => createTexture(scale));
  const type = createTexture(
    1,
    0,
    Math.round(TYPE_ROWS * TYPE_ROW_HEIGHT * ratio),
  );
  const output = createTexture(1);

  const uniforms = device.createBuffer({
    size: UNIFORM_FLOATS * 4,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });

  const module = device.createShaderModule({ code: waveShader });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "vs" },
    fragment: {
      module,
      entryPoint: "fs",
      targets: [{ format: FORMAT }],
    },
  });

  const bindings = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: uniforms } },
      {
        binding: 1,
        resource: device.createSampler({
          magFilter: "linear",
          minFilter: "linear",
        }),
      },
      { binding: 2, resource: snapshot.createView() },
      ...blurs.map((texture, i) => ({
        binding: 3 + i,
        resource: texture.createView(),
      })),
      { binding: 6, resource: type.createView() },
    ],
  });

  return {
    device,
    pixelWidth: w,
    pixelHeight: h,
    ratio,
    snapshot,
    blurs,
    type,
    output,
    uniforms,
    pipeline,
    bindings,
  };
};

type Resources = ReturnType<typeof createResources>;

/** Fills the three blurred copies from the snapshot, with Skia. */
const drawBlurs = ({ snapshot, blurs, ratio }: Resources) => {
  let input = snapshot;
  blurs.forEach((texture, i) => {
    const [scale, sigma] = BLURS[i];
    const image = Skia.Image.MakeFromGPUTexture(input);
    const surface = Skia.Surface.MakeFromGPUTexture(texture);
    const paint = Skia.Paint();
    const s = (sigma * ratio) / scale;
    paint.setImageFilter(Skia.ImageFilter.MakeBlur(s, s, TileMode.Clamp, null));
    surface
      .getCanvas()
      .drawImageRectOptions(
        image,
        Skia.XYWHRect(0, 0, input.width, input.height),
        Skia.XYWHRect(0, 0, texture.width, texture.height),
        FilterMode.Linear,
        MipmapMode.None,
        paint,
      );
    // Submitted on the shared queue, ahead of the pass that samples it.
    surface.flush();
    surface.dispose();
    image.dispose();
    input = texture;
  });
};

const setType = ({ type, ratio }: Resources, width: number, detail: string) => {
  const surface = Skia.Surface.MakeFromGPUTexture(type);
  const canvas = surface.getCanvas();
  canvas.save();
  canvas.scale(ratio, ratio);
  drawType(canvas, width, detail);
  canvas.restore();
  surface.flush();
  surface.dispose();
};

/**
 * Renders the light with WebGPU, on the UI thread, into a texture that a Skia
 * canvas draws as `image`. Nothing runs unless `setActive(true)` was called.
 */
export const useLightRenderer = ({
  width,
  height,
  source,
  button,
  timeline,
}: Options) => {
  // Changes when a lost device has been replaced, which makes everything again.
  const gpu = useGPU();
  const image = useSharedValue<SkImage | null>(null);
  const resources = useSharedValue<Resources | null>(null);
  const previousY = useSharedValue(0);
  const speed = useSharedValue(0);
  const icons = useMemo(() => iconCenters(width), [width]);

  const current = useMemo(
    () =>
      gpu.isAvailable && width > 0 && height > 0
        ? createResources(width, height)
        : null,
    [gpu, width, height],
  );

  /** Copies the interface to the GPU, with its blurred versions and the type. */
  const capture = useCallback(async (detail: string) => {
    if (!current || !source.current) {
      return false;
    }
    setType(current, width, detail);
    await current.device.queue.drawElementImageToTexture(
      { source },
      { texture: current.snapshot, premultipliedAlpha: true },
    );
    drawBlurs(current);
    return true;
  }, [current, source, width]);

  useEffect(() => {
    if (!current) {
      return;
    }
    resources.set(current);
    // Compiles Skia's blur pipelines now rather than under the first press.
    drawBlurs(current);
    return () => {
      resources.set(null);
      const last = image.get();
      image.set(null);
      // The image goes before the texture it samples.
      last?.dispose();
      [
        current.snapshot,
        current.type,
        current.output,
        ...current.blurs,
      ].forEach((texture) => texture.destroy());
      current.uniforms.destroy();
    };
  }, [current, image, resources]);

  const { setActive } = useFrameCallback((frame) => {
    "worklet";
    const r = resources.get();
    if (!r || !Skia.gpu.foreground) {
      return;
    }
    const dt = Math.min(Math.max(frame.timeSincePreviousFrame ?? 16, 1), 50) / 1000;
    const time = timeline.clock.get() + dt;
    timeline.clock.set(time);
    const aspect = height / width;

    const travel = timeline.travel.get();
    const energy = timeline.energy.get();
    const recede = timeline.recede.get();
    const ghost = timeline.ghost.get();
    const returning = timeline.returning.get();

    // The wave rests with its center on the bottom edge, and leaves through the
    // top one. It never quite stands still.
    const idle = 1 - travel;
    const x = 0.53 + Math.sin(time * 0.62) * 0.025 * idle;
    const y =
      lerp(
        lerp(aspect + 1, aspect + 0.03, timeline.rise.get()) +
          Math.sin(time * 0.95) * 0.014,
        -0.2,
        travel,
      ) -
      (1 - energy) * 0.22 * travel;

    // What moves during an exposure blurs along its way.
    const v = Math.abs(y - previousY.get()) / dt;
    previousY.set(y);
    speed.set(lerp(speed.get(), Math.min(v, 9), 1 - Math.exp(-dt * 22)));
    const trail = travel > 0 ? speed.get() * 0.009 : 0;
    // Low and wide while it rests, a little fuller once it is on its way.
    const flight = smoothstep(0, 0.4, travel);
    const radiusX = lerp(0.69, 0.67, flight);
    const radiusY = lerp(0.58, 0.62, flight);

    // The status changes behind the light: the old one goes as the wave reaches
    // it, the new one is there once the wave has passed.
    const labelY = aspect / 2;
    const leaving = returning || smoothstep(-0.3, 0.0, labelY - (y - radiusY));
    const arriving = returning || smoothstep(0.0, 0.5, labelY - (y + radiusY));

    const b = button.get();
    r.device.queue.writeBuffer(
      r.uniforms,
      0,
      new Float32Array([
        r.pixelWidth,
        r.pixelHeight,
        aspect,
        time,
        // wave: center, radius
        x,
        y,
        radiusX,
        radiusY,
        // focus: softness, white
        0.105,
        Math.sqrt(0.105 * 0.105 + trail * trail),
        energy * energy,
        0,
        // light: opacity, charge, arrival, launched
        energy,
        timeline.charge.get(),
        smoothstep(0.75, 1, travel),
        smoothstep(0, 0.1, travel),
        // ui: scale, blur level, opacity, opacity of the button
        lerp(1, 0.965, recede),
        2.2 * recede * recede,
        lerp(1, ghost, recede),
        lerp(1, Math.min(1, ghost * 3.1), recede),
        // button
        b.x / width,
        b.y / width,
        b.halfWidth / width,
        b.halfHeight / width,
        // label: center, opacity, leaving, arriving
        labelY,
        timeline.label.get(),
        leaving,
        arriving,
        // detail: done, offset, icons
        timeline.done.get(),
        26,
        icons.pending / width,
        icons.done / width,
        backgroundRGB[0],
        backgroundRGB[1],
        backgroundRGB[2],
        width,
      ]),
    );

    const encoder = r.device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        { view: r.output.createView(), loadOp: "clear", storeOp: "store" },
      ],
    });
    pass.setPipeline(r.pipeline);
    pass.setBindGroup(0, r.bindings);
    pass.draw(3);
    pass.end();
    r.device.queue.submit([encoder.finish()]);

    // The texture is the same every frame; the new image object is what makes
    // the canvas draw again.
    const last = image.get();
    image.set(Skia.Image.MakeFromGPUTexture(r.output));
    last?.dispose();
  }, false);

  const stop = useCallback(() => {
    setActive(false);
    const last = image.get();
    image.set(null);
    last?.dispose();
  }, [image, setActive]);

  return { image, capture, setActive, stop };
};
