// Anti-flicker guard for loading screens. A request that finishes within `showDelayMs`
// never shows the loader at all; once the loader is shown it stays for at least
// `minVisibleMs`, so a fast response does not flash it on and off.
// The web twin is web/src/hooks/useAntiFlicker.js (same code).

import { useEffect, useRef, useState } from "react";

export default function useAntiFlicker(visible, { showDelayMs = 150, minVisibleMs = 500 } = {}) {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    let timer;
    if (visible && !shown) {
      timer = setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, showDelayMs);
    } else if (!visible && shown) {
      const left = Math.max(0, minVisibleMs - (Date.now() - shownAt.current));
      timer = setTimeout(() => setShown(false), left);
    }
    return () => clearTimeout(timer);
  }, [visible, shown, showDelayMs, minVisibleMs]);

  return shown;
}
