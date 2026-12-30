import { WAVE_SHADER } from "@/constants/components/top-up-shaders.const";
import {
  LIGHT_BLURS,
  LIGHT_FORMAT,
  LIGHT_FRAMES,
  LIGHT_UNIFORM_FLOATS,
  STATUS_ROW_HEIGHT,
  STATUS_ROWS,
} from "@/constants/components/top-up.const";
import { PixelRatio } from "react-native";
import { Skia } from "react-native-skia";
import { importDevice } from "react-native-webgpu";
import type { ILightResources } from "../interface";

const createLightResources = (
  width: number,
  height: number,
): ILightResources => {
  const ratio = PixelRatio.get();
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  const device = importDevice(Skia.getNativeDevice());

  const createTexture = (scale: number, extraUsage = 0, tall = pixelHeight) =>
    device.createTexture({
      size: [Math.ceil(pixelWidth / scale), Math.ceil(tall / scale)],
      format: LIGHT_FORMAT,
      usage:
        GPUTextureUsage.RENDER_ATTACHMENT |
        GPUTextureUsage.TEXTURE_BINDING |
        extraUsage,
    });

  const snapshot = createTexture(1, GPUTextureUsage.COPY_DST);
  const blurs = LIGHT_BLURS.map(({ scale }) => createTexture(scale));
  const status = createTexture(
    1,
    0,
    Math.round(STATUS_ROWS * STATUS_ROW_HEIGHT * ratio),
  );
  const outputs = Array.from({ length: LIGHT_FRAMES }, () => createTexture(1));

  const uniforms = device.createBuffer({
    size: LIGHT_UNIFORM_FLOATS * 4,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });

  const module = device.createShaderModule({ code: WAVE_SHADER });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "vs" },
    fragment: {
      module,
      entryPoint: "fs",
      targets: [{ format: LIGHT_FORMAT }],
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
      { binding: 6, resource: status.createView() },
    ],
  });

  return {
    device,
    pixelWidth,
    pixelHeight,
    ratio,
    snapshot,
    blurs,
    status,
    outputs,
    uniforms,
    pipeline,
    bindings,
  };
};

const destroyLightResources = ({
  snapshot,
  status,
  outputs,
  blurs,
  uniforms,
}: ILightResources) => {
  [snapshot, status, ...outputs, ...blurs].forEach((texture) =>
    texture.destroy(),
  );
  uniforms.destroy();
};

export { createLightResources, destroyLightResources };
