import { useEffect, useRef } from "react";

/**
 * Runs `callback` on a fixed interval while the page is visible,
 * and triggers an immediate refresh when the tab becomes visible again.
 */
export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs = 30_000,
  enabled = true
) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      if (document.visibilityState === "visible") {
        void savedCallback.current();
      }
    };

    const id = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [intervalMs, enabled]);
}
