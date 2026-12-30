import type { TIMELINE_TRACKS } from "@/constants/components/top-up.const";
import type { ICurrency } from "@/constants/interface";
import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import type { SharedValue } from "react-native-reanimated";

type TTimelineTracks = Record<
  (typeof TIMELINE_TRACKS)[number],
  SharedValue<number>
>;

interface ITopUpTimeline extends TTimelineTracks {
  start: () => void;
  launch: (onLeave: () => void) => Promise<void>;
  refocus: () => Promise<void>;
}

interface ITopUpScreen {
  initialAmount: string;
  balance: number;
  onTopUp: (amount: number, currency: ICurrency) => Promise<void>;
  onDone: (amount: number, currency: ICurrency) => void;
}

interface IButtonBox {
  x: number;
  y: number;
  halfWidth: number;
  halfHeight: number;
}

interface ILightRendererOptions {
  width: number;
  height: number;
  source: RefObject<ComponentRef<typeof View> | null>;
  button: SharedValue<IButtonBox>;
  press: SharedValue<number>;
  timeline: ITopUpTimeline;
}

interface ILightResources {
  device: GPUDevice;
  pixelWidth: number;
  pixelHeight: number;
  ratio: number;
  snapshot: GPUTexture;
  blurs: GPUTexture[];
  status: GPUTexture;
  outputs: GPUTexture[];
  uniforms: GPUBuffer;
  pipeline: GPURenderPipeline;
  bindings: GPUBindGroup;
}

export {
  type IButtonBox,
  type ILightRendererOptions,
  type ILightResources,
  type ITopUpScreen,
  type ITopUpTimeline,
  type TTimelineTracks,
};
