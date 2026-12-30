import type { IAmountLine, IGlyph, TGlyphSide } from "../interface";
import { getAmountWidth } from "./measure.util";

const placeGlyphs = (
  value: string,
  start: number,
  id: number,
  from: TGlyphSide,
) =>
  value
    .slice(start)
    .split("")
    .map(
      (char, i): IGlyph => ({
        id: id + i,
        char,
        left: getAmountWidth(value.slice(0, start + i)),
        from,
        to: 0,
      }),
    );

const createLine = (value: string): IAmountLine => ({
  value,
  nextId: value.length,
  glyphs: placeGlyphs(value, 0, 0, 0),
});

const advanceLine = (line: IAmountLine, value: string): IAmountLine => {
  let kept = 0;
  while (kept < value.length && value[kept] === line.value[kept]) {
    kept++;
  }
  const deleting = value.length < line.value.length || value === "0";
  const added = placeGlyphs(value, kept, line.nextId, deleting ? -1 : 1);
  let index = 0;
  const glyphs = line.glyphs.map((glyph): IGlyph => {
    if (glyph.to !== 0 || index++ < kept) {
      return glyph;
    }
    return { ...glyph, to: deleting ? 1 : -1 };
  });
  return {
    value,
    nextId: line.nextId + added.length,
    glyphs: [...glyphs, ...added],
  };
};

const removeGlyph = (line: IAmountLine, id: number): IAmountLine => ({
  ...line,
  glyphs: line.glyphs.filter((glyph) => glyph.id !== id),
});

export { advanceLine, createLine, removeGlyph };
