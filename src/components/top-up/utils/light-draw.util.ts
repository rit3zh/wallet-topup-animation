import { LIGHT_BLURS } from "@/constants/components/top-up.const";
import { FilterMode, MipmapMode, Skia, TileMode } from "react-native-skia";
import type { ILightResources } from "../interface";
import { drawStatusText } from "./status-text.util";

const drawBlurs = ({ snapshot, blurs, ratio }: ILightResources) => {
  let input = snapshot;
  blurs.forEach((texture, i) => {
    const { scale, sigma } = LIGHT_BLURS[i];
    const image = Skia.Image.MakeFromGPUTexture(input);
    const surface = Skia.Surface.MakeFromGPUTexture(texture);
    const paint = Skia.Paint();
    const blur = (sigma * ratio) / scale;
    paint.setImageFilter(
      Skia.ImageFilter.MakeBlur(blur, blur, TileMode.Clamp, null),
    );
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
    surface.flush();
    surface.dispose();
    image.dispose();
    input = texture;
  });
};

const drawStatus = (
  { status, ratio }: ILightResources,
  width: number,
  detail: string,
) => {
  const surface = Skia.Surface.MakeFromGPUTexture(status);
  const canvas = surface.getCanvas();
  canvas.save();
  canvas.scale(ratio, ratio);
  drawStatusText(canvas, width, detail);
  canvas.restore();
  surface.flush();
  surface.dispose();
};

const drawLight = (
  resources: ILightResources,
  output: GPUTexture,
  uniforms: number[],
) => {
  "worklet";
  const { device, pipeline, bindings } = resources;
  device.queue.writeBuffer(resources.uniforms, 0, new Float32Array(uniforms));

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: [
      { view: output.createView(), loadOp: "clear", storeOp: "store" },
    ],
  });
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindings);
  pass.draw(3);
  pass.end();
  device.queue.submit([encoder.finish()]);
};

export { drawBlurs, drawLight, drawStatus };
