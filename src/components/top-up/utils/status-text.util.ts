import {
  STATUS_DONE,
  STATUS_ICON_GAP,
  STATUS_ICON_SIZE,
  STATUS_PENDING,
  STATUS_ROW_HEIGHT,
} from "@/constants/components/top-up.const";
import { FONT_SKIA } from "@/constants/typography.const";
import {
  BlendMode,
  matchFont,
  Skia,
  TileMode,
  type SkCanvas,
  type SkFont,
} from "react-native-skia";

const font = matchFont({
  fontFamily: FONT_SKIA,
  fontSize: 17,
  fontWeight: "500",
});
const detailFont = matchFont({
  fontFamily: FONT_SKIA,
  fontSize: 14,
  fontWeight: "400",
});

const getLineStart = (text: string, width: number) =>
  (width - (STATUS_ICON_SIZE + STATUS_ICON_GAP + font.getTextWidth(text))) / 2;

const getTextStart = (text: string, width: number) =>
  getLineStart(text, width) + STATUS_ICON_SIZE + STATUS_ICON_GAP;

const getStatusIconCenters = (width: number) => ({
  pending: getLineStart(STATUS_PENDING, width) + STATUS_ICON_SIZE / 2,
  done: getLineStart(STATUS_DONE, width) + STATUS_ICON_SIZE / 2,
});

const createAdditivePaint = (color: string) => {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  paint.setBlendMode(BlendMode.Plus);
  return paint;
};

const drawStatusText = (canvas: SkCanvas, width: number, detail: string) => {
  const sharp = createAdditivePaint("#FF0000");
  const soft = createAdditivePaint("#00FF00");
  soft.setImageFilter(
    Skia.ImageFilter.MakeBlur(3.2, 3.2, TileMode.Decal, null),
  );

  const drawRow = (text: string, x: number, row: number, face: SkFont) => {
    const baseline = (row + 0.5) * STATUS_ROW_HEIGHT + face.getSize() * 0.355;
    canvas.drawText(text, x, baseline, soft, face);
    canvas.drawText(text, x, baseline, sharp, face);
  };

  canvas.clear(Skia.Color("black"));
  drawRow(STATUS_PENDING, getTextStart(STATUS_PENDING, width), 0, font);
  drawRow(STATUS_DONE, getTextStart(STATUS_DONE, width), 1, font);
  drawRow(detail, (width - detailFont.getTextWidth(detail)) / 2, 2, detailFont);
};

export { drawStatusText, getStatusIconCenters };
