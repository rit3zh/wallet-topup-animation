import {
  TIMELINE_CHARGE_EASING,
  TIMELINE_CHARGE_MS,
  TIMELINE_CHECK_MS,
  TIMELINE_FADE_EASING,
  TIMELINE_FADE_MS,
  TIMELINE_LABEL_DELAY_MS,
  TIMELINE_LABEL_IN_MS,
  TIMELINE_LABEL_OUT_MS,
  TIMELINE_RECEDE_EASING,
  TIMELINE_RECEDE_MS,
  TIMELINE_REFOCUS_EASING,
  TIMELINE_REFOCUS_MS,
  TIMELINE_RISE_DELAY_MS,
  TIMELINE_RISE_SPRING,
  TIMELINE_TRACKS,
  TIMELINE_TRAVEL_EASING,
  TIMELINE_TRAVEL_MS,
} from "@/constants/components/top-up.const";
import {
  Easing,
  makeMutable,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import type { ITopUpTimeline, TTimelineTracks } from "../interface";

const createTimeline = (): ITopUpTimeline => {
  const tracks = Object.fromEntries(
    TIMELINE_TRACKS.map((name) => [name, makeMutable(0)]),
  ) as unknown as TTimelineTracks;

  const start = () => {
    scheduleOnUI(() => {
      "worklet";
      tracks.clock.set(Math.random() * 60);
      tracks.returning.set(0);
      tracks.charge.set(0);
      tracks.travel.set(0);
      tracks.done.set(0);
      tracks.energy.set(1);
      tracks.ghost.set(0.2);
      tracks.recede.set(0);
      tracks.recede.set(
        withTiming(1, {
          duration: TIMELINE_RECEDE_MS,
          easing: TIMELINE_RECEDE_EASING,
        }),
      );
      tracks.rise.set(0);
      tracks.rise.set(
        withDelay(TIMELINE_RISE_DELAY_MS, withSpring(1, TIMELINE_RISE_SPRING)),
      );
      tracks.label.set(0);
      tracks.label.set(
        withDelay(
          TIMELINE_LABEL_DELAY_MS,
          withTiming(1, { duration: TIMELINE_LABEL_IN_MS }),
        ),
      );
    });
  };

  const launch = (onLeave: () => void) =>
    new Promise<void>((resolve) => {
      const settled = () => resolve();
      scheduleOnUI(() => {
        "worklet";
        const leave = TIMELINE_CHARGE_MS * 0.7;
        tracks.charge.set(
          withTiming(
            1,
            { duration: TIMELINE_CHARGE_MS, easing: TIMELINE_CHARGE_EASING },
            (finished) => {
              if (finished) {
                scheduleOnRN(onLeave);
              }
            },
          ),
        );
        tracks.travel.set(
          withDelay(
            leave,
            withTiming(1, {
              duration: TIMELINE_TRAVEL_MS,
              easing: TIMELINE_TRAVEL_EASING,
            }),
          ),
        );
        tracks.done.set(
          withDelay(
            leave + TIMELINE_TRAVEL_MS * 0.49,
            withTiming(1, {
              duration: TIMELINE_CHECK_MS,
              easing: Easing.linear,
            }),
          ),
        );
        tracks.energy.set(
          withDelay(
            leave + TIMELINE_TRAVEL_MS * 0.62,
            withTiming(
              0,
              { duration: TIMELINE_FADE_MS, easing: TIMELINE_FADE_EASING },
              (finished) => {
                if (finished) {
                  scheduleOnRN(settled);
                }
              },
            ),
          ),
        );
      });
    });

  const refocus = () =>
    new Promise<void>((resolve) => {
      const settled = () => resolve();
      scheduleOnUI(() => {
        "worklet";
        const config = {
          duration: TIMELINE_REFOCUS_MS,
          easing: TIMELINE_REFOCUS_EASING,
        };
        if (tracks.travel.get() > 0) {
          tracks.returning.set(1);
          tracks.ghost.set(0);
          tracks.energy.set(0);
          tracks.charge.set(0);
          tracks.travel.set(0);
          tracks.rise.set(0);
        } else {
          tracks.rise.set(withTiming(0, config));
        }
        tracks.label.set(withTiming(0, { duration: TIMELINE_LABEL_OUT_MS }));
        tracks.recede.set(
          withTiming(0, config, (finished) => {
            if (finished) {
              scheduleOnRN(settled);
            }
          }),
        );
      });
    });

  return { ...tracks, start, launch, refocus };
};

export { createTimeline };
