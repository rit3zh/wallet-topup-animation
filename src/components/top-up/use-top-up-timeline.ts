import { useMemo } from "react";
import {
  Easing,
  makeMutable,
  type SharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { easing, timing } from "./constants";

const tracks = [
  /** Seconds, advanced by the renderer. */
  "clock",
  /** How far the interface has stepped back, and what it keeps of itself there. */
  "recede",
  "ghost",
  /** The wave comes up from below. */
  "rise",
  /** Its light turns white. */
  "charge",
  /** It crosses the screen. */
  "travel",
  /** What is left of its light. */
  "energy",
  /** The status line comes in; its check draws itself. */
  "label",
  "done",
  /** 1 once the wave has been and gone, while the screen comes back. */
  "returning",
] as const;

type Track = (typeof tracks)[number];
type Tracks = Record<Track, SharedValue<number>>;

const createTimeline = () => {
  const values = Object.fromEntries(
    tracks.map((name) => [name, makeMutable(0)]),
  ) as unknown as Tracks;

  // Every change of phase is one worklet, so that all of its values move on the
  // same frame.

  const start = () => {
    scheduleOnUI(() => {
      "worklet";
      // Never the same light twice.
      values.clock.set(Math.random() * 60);
      values.returning.set(0);
      values.charge.set(0);
      values.travel.set(0);
      values.done.set(0);
      values.energy.set(1);
      values.ghost.set(0.2);
      values.recede.set(0);
      values.recede.set(
        withTiming(1, { duration: timing.recede, easing: easing.recede }),
      );
      values.rise.set(0);
      // Critically damped: it comes to rest, it does not bounce.
      values.rise.set(
        withDelay(110, withSpring(1, { stiffness: 42, damping: 13, mass: 1 })),
      );
      values.label.set(0);
      values.label.set(withDelay(220, withTiming(1, { duration: 420 })));
    });
  };

  /** Sends the wave up. Resolves when its light has gone out. */
  const launch = (onLeave: () => void) =>
    new Promise<void>((resolve) => {
      const settled = () => resolve();
      scheduleOnUI(() => {
        "worklet";
        const { charge, travel, fade } = timing;
        const leave = charge * 0.7;
        values.charge.set(
          withTiming(
            1,
            { duration: charge, easing: easing.charge },
            (finished) => {
              if (finished) {
                scheduleOnRN(onLeave);
              }
            },
          ),
        );
        values.travel.set(
          withDelay(
            leave,
            withTiming(1, { duration: travel, easing: easing.travel }),
          ),
        );
        values.done.set(
          withDelay(
            leave + travel * 0.46,
            withTiming(1, { duration: 760, easing: Easing.linear }),
          ),
        );
        values.energy.set(
          withDelay(
            leave + travel * 0.6,
            withTiming(0, { duration: fade, easing: easing.fade }, (finished) => {
              if (finished) {
                scheduleOnRN(settled);
              }
            }),
          ),
        );
      });
    });

  /** Brings the interface back in focus. Before a launch, the wave sinks too. */
  const refocus = () =>
    new Promise<void>((resolve) => {
      const settled = () => resolve();
      scheduleOnUI(() => {
        "worklet";
        const config = { duration: timing.refocus, easing: easing.refocus };
        if (values.travel.get() > 0) {
          values.returning.set(1);
          values.ghost.set(0);
          values.energy.set(0);
          values.charge.set(0);
          values.travel.set(0);
          values.rise.set(0);
        } else {
          values.rise.set(withTiming(0, config));
        }
        values.label.set(withTiming(0, { duration: 220 }));
        values.recede.set(
          withTiming(0, config, (finished) => {
            if (finished) {
              scheduleOnRN(settled);
            }
          }),
        );
      });
    });

  return { ...values, start, launch, refocus };
};

export type TopUpTimeline = ReturnType<typeof createTimeline>;

export const useTopUpTimeline = () => useMemo(() => createTimeline(), []);
