import {
  LIGHT_FRAMES,
  LIGHT_HIDDEN_OFFSET,
  STATUS_DETAIL_OFFSET,
} from "@/constants/components/top-up.const";
import { PALETTE_BACKGROUND_RGB } from "@/constants/palette.const";
import { lerp, smoothstep } from "@/utils/easing.util";
import { useCallback, useEffect, useMemo } from "react";
import { useFrameCallback, useSharedValue } from "react-native-reanimated";
import { Skia, type SkImage, useGPU } from "react-native-skia";
import type { ILightRendererOptions, ILightResources } from "../interface";
import { drawBlurs, drawLight, drawStatus } from "../utils/light-draw.util";
import {
  createLightResources,
  destroyLightResources,
} from "../utils/light-resources.util";
import { getStatusIconCenters } from "../utils/status-text.util";

const useLightRenderer = ({
  width,
  height,
  source,
  button,
  press,
  timeline,
}: ILightRendererOptions) => {
  const gpu = useGPU();
  const image = useSharedValue<SkImage | null>(null);
  const resources = useSharedValue<ILightResources | null>(null);
  const previousY = useSharedValue(0);
  const speed = useSharedValue(0);
  const turn = useSharedValue(0);
  const icons = useMemo(() => getStatusIconCenters(width), [width]);

  const current = useMemo(
    () =>
      gpu.isAvailable && width > 0 && height > 0
        ? createLightResources(width, height)
        : null,
    [gpu, width, height],
  );

  const capture = useCallback(
    async <T extends string>(detail: T) => {
      if (!current || !source.current) {
        return false;
      }
      drawStatus(current, width, detail);
      await current.device.queue.drawElementImageToTexture(
        { source, afterScreenUpdates: false },
        { texture: current.snapshot, premultipliedAlpha: true },
      );
      drawBlurs(current);
      return true;
    },
    [current, source, width],
  );

  useEffect(() => {
    if (!current) {
      return;
    }
    resources.set(current);
    drawBlurs(current);
    return () => {
      resources.set(null);
      const last = image.get();
      image.set(null);
      last?.dispose();
      destroyLightResources(current);
    };
  }, [current, image, resources]);

  const { setActive } = useFrameCallback((frame) => {
    "worklet";
    const gpuResources = resources.get();
    if (!gpuResources || !Skia.gpu.foreground) {
      return;
    }
    const dt =
      Math.min(Math.max(frame.timeSincePreviousFrame ?? 16, 1), 50) / 1000;
    const time = timeline.clock.get() + dt;
    timeline.clock.set(time);
    const aspect = height / width;

    const rise = timeline.rise.get();
    const travel = timeline.travel.get();
    const energy = timeline.energy.get();
    const recede = timeline.recede.get();
    const ghost = timeline.ghost.get();
    const returning = timeline.returning.get();

    const idle = 1 - travel;
    const x = 0.53 + Math.sin(time * 0.62) * 0.025 * idle;
    const y =
      lerp(
        lerp(aspect + LIGHT_HIDDEN_OFFSET, aspect + 0.03, rise) +
          Math.sin(time * 0.95) * 0.014,
        -0.2,
        travel,
      ) -
      (1 - energy) * 0.22 * travel;

    const velocity = Math.abs(y - previousY.get()) / dt;
    previousY.set(y);
    speed.set(
      lerp(speed.get(), Math.min(velocity, 12), 1 - Math.exp(-dt * 22)),
    );
    const trail = travel > 0 ? speed.get() * 0.009 : 0;
    const distortion = (0.02 + speed.get() * 0.0024) * smoothstep(0, 0.3, rise);
    const flight = smoothstep(0, 0.4, travel);
    const radiusX = lerp(0.69, 0.67, flight);
    const radiusY = lerp(0.58, 0.62, flight);
    const softnessX = 0.105;
    const softnessY = Math.sqrt(softnessX * softnessX + trail * trail);

    const labelY = aspect / 2;
    const leaving = returning || smoothstep(-0.3, 0.0, labelY - (y - radiusY));
    const arriving = returning || smoothstep(0.0, 0.5, labelY - (y + radiusY));

    const arrival = smoothstep(0.75, 1, travel);
    const launched = smoothstep(0, 0.1, travel);
    const scale = lerp(1, 0.965, recede);
    const blurLevel = 2.2 * recede * recede;
    const opacity = lerp(1, ghost, recede);
    const buttonOpacity = lerp(1, Math.min(1, ghost * 3.1), recede);

    const box = button.get();
    const view = [
      gpuResources.pixelWidth,
      gpuResources.pixelHeight,
      aspect,
      time,
    ];
    const wave = [x, y, radiusX, radiusY];
    const focus = [softnessX, softnessY, energy * energy, distortion];
    const light = [energy, timeline.charge.get(), arrival, launched];
    const ui = [scale, blurLevel, opacity, buttonOpacity];
    const pill = [
      box.x / width,
      box.y / width,
      box.halfWidth / width,
      box.halfHeight / width,
    ];
    const label = [labelY, timeline.label.get(), leaving, arriving];
    const detail = [
      timeline.done.get(),
      STATUS_DETAIL_OFFSET,
      icons.pending / width,
      icons.done / width,
    ];
    const background = [
      PALETTE_BACKGROUND_RGB[0],
      PALETTE_BACKGROUND_RGB[1],
      PALETTE_BACKGROUND_RGB[2],
      width,
    ];

    const pressed = [press.get() * (1 - recede), 0, 0, 0];

    const output = gpuResources.outputs[turn.get()];
    turn.set((turn.get() + 1) % LIGHT_FRAMES);
    drawLight(gpuResources, output, [
      ...view,
      ...wave,
      ...focus,
      ...light,
      ...ui,
      ...pill,
      ...label,
      ...detail,
      ...background,
      ...pressed,
    ]);

    const last = image.get();
    image.set(Skia.Image.MakeFromGPUTexture(output));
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

export { useLightRenderer };
