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

/** The scene is drawn in a square of this size, and scaled to fit. */
const SCENE = 100;

const HAZE = "M-5 36 C15 27 30 33 46 30 S78 25 105 34 V56 H-5 Z";
const FAR_RIDGE =
  "M-5 50 L10 42 L20 46 L34 35 L45 43 L57 38 L70 47 L84 40 L105 50 V105 H-5 Z";
const PEAK = "M-5 82 L12 64 L22 58 L36 42 L46 53 L54 60 L66 74 L82 86 L105 98 V105 H-5 Z";
/** The side of the peak that catches the last light. */
const SNOW =
  "M36 42 L46 53 L54 60 L66 74 L82 86 L70 83 L61 80 L57 71 L49 69 L46 60 L40 57 Z";
const NEAR_RIDGE = "M-5 92 L18 82 L36 88 L58 82 L76 74 L105 62 V105 H-5 Z";

/** Mountains at dusk, the picture of the wallet. */
export const WalletAvatar = ({ size }: { size: number }) => (
  <Canvas style={{ width: size, height: size }}>
    <Group
      transform={[{ scale: size / SCENE }]}
      clip={rrect(rect(0, 0, SCENE, SCENE), SCENE / 2, SCENE / 2)}
    >
      <Rect x={0} y={0} width={SCENE} height={SCENE}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, 50)}
          colors={["#8FB8F2", "#D5DCFA", "#E9B4EC"]}
        />
      </Rect>
      <Path path={HAZE}>
        <LinearGradient
          start={vec(0, 28)}
          end={vec(0, 54)}
          colors={["#8E7BE0", "#D79BEA"]}
        />
        <Blur blur={1.5} />
      </Path>
      <Path path={FAR_RIDGE}>
        <LinearGradient
          start={vec(0, 36)}
          end={vec(0, 84)}
          colors={["#4F9BF5", "#1B49B8"]}
        />
      </Path>
      <Path path={PEAK}>
        <LinearGradient
          start={vec(20, 44)}
          end={vec(50, 100)}
          colors={["#24409F", "#0E1B58"]}
        />
      </Path>
      <Path path={SNOW}>
        <LinearGradient
          start={vec(38, 42)}
          end={vec(74, 86)}
          colors={["#CFE6FF", "#3F86EA"]}
        />
      </Path>
      <Path path={NEAR_RIDGE}>
        <LinearGradient
          start={vec(0, 64)}
          end={vec(0, 100)}
          colors={["#14256F", "#070E33"]}
        />
      </Path>
    </Group>
  </Canvas>
);
