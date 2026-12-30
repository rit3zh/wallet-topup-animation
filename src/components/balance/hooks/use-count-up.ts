import { BALANCE_COUNT_MS } from "@/constants/components/balance.const";
import { useEffect, useRef, useState } from "react";

const useCountUp = <T extends number>(value: T) => {
  const [shown, setShown] = useState<number>(value);
  const latest = useRef<number>(value);

  useEffect(() => {
    const from = latest.current;
    if (from === value) {
      return;
    }
    let frame = 0;
    let start = null;
    const tick = <T extends number>(now: T) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / BALANCE_COUNT_MS);
      const next = from + (value - from) * (1 - Math.pow(1 - progress, 4));
      latest.current = progress === 1 ? value : next;
      setShown(latest.current);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return shown;
};

export { useCountUp };
