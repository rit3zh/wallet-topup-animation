import { matchFont } from "react-native-skia";

import {
  AMOUNT_FONT_SIZE,
  AMOUNT_FONT_SIZE_MEDIUM,
  AMOUNT_FONT_SIZE_SMALL,
  AMOUNT_LETTER_SPACING,
} from "@/constants/components/amount.const";
import { FONT_SKIA } from "@/constants/typography.const";

const font = matchFont({
  fontFamily: FONT_SKIA,
  fontSize: AMOUNT_FONT_SIZE,
  fontWeight: "600",
});

const getAmountWidth = <T extends string>(text: T) =>
  text
    .split("")
    .reduce(
      (sum, char) => sum + font.getTextWidth(char) + AMOUNT_LETTER_SPACING,
      0,
    );

const getAmountScale = (text: string) => {
  if (text.length <= 4) {
    return 1;
  }
  const size =
    text.length <= 6 ? AMOUNT_FONT_SIZE_MEDIUM : AMOUNT_FONT_SIZE_SMALL;
  return size / AMOUNT_FONT_SIZE;
};

export { getAmountScale, getAmountWidth };
