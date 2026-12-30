import { useMemo } from "react";
import { createTimeline } from "../utils/create-timeline.util";

const useTopUpTimeline = () => useMemo(() => createTimeline(), []);
export { useTopUpTimeline };
