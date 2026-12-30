import {
  WALLET_AVATAR_FAR_RIDGE_COLORS,
  WALLET_AVATAR_FAR_RIDGE_PATH,
  WALLET_AVATAR_HAZE_COLORS,
  WALLET_AVATAR_HAZE_PATH,
  WALLET_AVATAR_NEAR_RIDGE_COLORS,
  WALLET_AVATAR_NEAR_RIDGE_PATH,
  WALLET_AVATAR_PEAK_COLORS,
  WALLET_AVATAR_PEAK_PATH,
  WALLET_AVATAR_SCENE_SIZE,
  WALLET_AVATAR_SKY_COLORS,
  WALLET_AVATAR_SNOW_COLORS,
  WALLET_AVATAR_SNOW_PATH,
} from "@/constants/components/wallet-avatar.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import {
  Blur,
  Canvas,
  Group,
  LinearGradient,
  Path,
  Rect,
  rect,
  rrect,
  vec,
} from "react-native-skia";
import type { IWalletAvatar } from "./interface";

const WalletAvatarBase: FC<IWalletAvatar> = ({ size }: IWalletAvatar) => (
  <Canvas style={{ width: size, height: size }}>
    <Group
      transform={[{ scale: size / WALLET_AVATAR_SCENE_SIZE }]}
      clip={rrect(
        rect(0, 0, WALLET_AVATAR_SCENE_SIZE, WALLET_AVATAR_SCENE_SIZE),
        WALLET_AVATAR_SCENE_SIZE / 2,
        WALLET_AVATAR_SCENE_SIZE / 2,
      )}
    >
      <Rect
        x={0}
        y={0}
        width={WALLET_AVATAR_SCENE_SIZE}
        height={WALLET_AVATAR_SCENE_SIZE}
      >
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, 50)}
          colors={WALLET_AVATAR_SKY_COLORS}
        />
      </Rect>
      <Path path={WALLET_AVATAR_HAZE_PATH}>
        <LinearGradient
          start={vec(0, 28)}
          end={vec(0, 54)}
          colors={WALLET_AVATAR_HAZE_COLORS}
        />
        <Blur blur={1.5} />
      </Path>
      <Path path={WALLET_AVATAR_FAR_RIDGE_PATH}>
        <LinearGradient
          start={vec(0, 36)}
          end={vec(0, 84)}
          colors={WALLET_AVATAR_FAR_RIDGE_COLORS}
        />
      </Path>
      <Path path={WALLET_AVATAR_PEAK_PATH}>
        <LinearGradient
          start={vec(20, 44)}
          end={vec(50, 100)}
          colors={WALLET_AVATAR_PEAK_COLORS}
        />
      </Path>
      <Path path={WALLET_AVATAR_SNOW_PATH}>
        <LinearGradient
          start={vec(38, 42)}
          end={vec(74, 86)}
          colors={WALLET_AVATAR_SNOW_COLORS}
        />
      </Path>
      <Path path={WALLET_AVATAR_NEAR_RIDGE_PATH}>
        <LinearGradient
          start={vec(0, 64)}
          end={vec(0, 100)}
          colors={WALLET_AVATAR_NEAR_RIDGE_COLORS}
        />
      </Path>
    </Group>
  </Canvas>
);

const WalletAvatar = registerComponent("WalletAvatar", WalletAvatarBase);

export { WalletAvatar };
