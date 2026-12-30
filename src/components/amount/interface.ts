import type { ICurrency } from "@/constants/interface";

type TGlyphSide = -1 | 0 | 1;

interface IGlyph {
  id: number;
  char: string;
  left: number;
  from: TGlyphSide;
  to: TGlyphSide;
}

interface IAmountLine {
  value: string;
  nextId: number;
  glyphs: IGlyph[];
}

interface IAmount {
  value: string;
  currency: ICurrency;
}

interface IDigit {
  glyph: IGlyph;
  onGone: (id: number) => void;
}

export {
  type IAmount,
  type IAmountLine,
  type IDigit,
  type IGlyph,
  type TGlyphSide,
};
