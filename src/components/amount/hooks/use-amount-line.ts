import { useCallback, useState } from "react";
import { advanceLine, createLine, removeGlyph } from "../utils/line.util";

const useAmountLine = <T extends string>(value: T) => {
  const [line, setLine] = useState(() => createLine(value));
  if (line.value !== value) {
    setLine(advanceLine(line, value));
  }

  const onGone = useCallback(
    (id: number) => setLine((current) => removeGlyph(current, id)),
    [],
  );

  return { glyphs: line.glyphs, onGone };
};

export { useAmountLine };
