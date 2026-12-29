import {
  BlendMode,
  matchFont,
  Skia,
  type SkCanvas,
  type SkFont,
  TileMode,
} from "react-native-skia";

import { fonts } from "./constants";
import { TYPE_ROW_HEIGHT } from "./shaders";

const PENDING = "Topping up wallet";
const DONE = "Wallet topped up";

const ICON = 20;
const GAP = 9;

const font = matchFont({
  fontFamily: fonts.skia,
  fontSize: 17,
  fontWeight: "500",
});
const detailFont = matchFont({
  fontFamily: fonts.skia,
  fontSize: 14,
  fontWeight: "400",
});

const lineStart = (text: string, width: number) =>
  (width - (ICON + GAP + font.getTextWidth(text))) / 2;

/** Centers of the spinner and of the check mark, in points. */
export const iconCenters = (width: number) => ({
  pending: lineStart(PENDING, width) + ICON / 2,
  done: lineStart(DONE, width) + ICON / 2,
});

/**
 * Sets the status lines, one per row. The shader reads this as coverage: red is
 * the type, green the same type out of focus, for it to blur in and out.
 */
export const drawType = (canvas: SkCanvas, width: number, detail: string) => {
  const sharp = Skia.Paint();
  sharp.setAntiAlias(true);
  sharp.setColor(Skia.Color("#FF0000"));
  // On black, with `Plus`, neither copy hides the other.
  sharp.setBlendMode(BlendMode.Plus);
  const soft = Skia.Paint();
  soft.setAntiAlias(true);
  soft.setColor(Skia.Color("#00FF00"));
  soft.setBlendMode(BlendMode.Plus);
  soft.setImageFilter(Skia.ImageFilter.MakeBlur(3.2, 3.2, TileMode.Decal, null));

  const drawRow = (text: string, x: number, row: number, face: SkFont) => {
    const baseline = (row + 0.5) * TYPE_ROW_HEIGHT + face.getSize() * 0.355;
    canvas.drawText(text, x, baseline, soft, face);
    canvas.drawText(text, x, baseline, sharp, face);
  };

  canvas.clear(Skia.Color("black"));
  drawRow(PENDING, lineStart(PENDING, width) + ICON + GAP, 0, font);
  drawRow(DONE, lineStart(DONE, width) + ICON + GAP, 1, font);
  drawRow(detail, (width - detailFont.getTextWidth(detail)) / 2, 2, detailFont);
};
