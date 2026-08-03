"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Timeline } from "animejs";

/** Keeps one Anime.js timeline per scene and guarantees cleanup in Strict Mode. */
export function useAnimeTimeline() {
  const timeline = useRef<Timeline | null>(null);

  const destroy = useCallback(() => {
    timeline.current?.cancel();
    timeline.current = null;
  }, []);

  const replace = useCallback((next: Timeline) => {
    timeline.current?.cancel();
    timeline.current = next;
    return next;
  }, []);

  const pause = useCallback(() => timeline.current?.pause(), []);
  const resume = useCallback(() => timeline.current?.resume(), []);

  useEffect(() => destroy, [destroy]);
  return { timeline, replace, destroy, pause, resume };
}
