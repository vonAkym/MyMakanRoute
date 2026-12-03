// Branded splash screen, shown once per browser session over the app while it loads.
// Choreography and timing match the splash reference video (6.5 s in total):
//   1. a short empty dark screen, then the mascot fades and grows in at the centre and waits
//   2. the mascot slides left while "MyMakanRoute" slides out from behind it
//   3. hold, then the wordmark slides back behind the mascot, which waits alone again
//   4. the mascot zooms towards the viewer and fades, revealing the app underneath
// Only transform and opacity are animated (GPU composited). The app renders underneath at the
// same time, so data keeps loading while the splash plays. The timeline itself lives in
// SplashScreen.css; this file measures the wordmark and reports when the animation ends.
// The mobile twin is mobile/src/components/AnimatedSplashScreen.js.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import mascotUrl from "../assets/mascot.svg";
import "./SplashScreen.css";

// ---- Tuning (keep in step with the CSS timeline in SplashScreen.css) ----
export const SPLASH_CONFIG = {
  durationMs: 6500, // full timeline; reduced motion uses reducedDurationMs
  reducedDurationMs: 1200,
  safetyMarginMs: 600, // onFinish still fires if animationend never arrives
  gapPx: 14, // space between the mascot and the wordmark
  storageKey: "mmr.splashSeen", // sessionStorage: show once per browser session
  replayQueryParam: "splash", // ?splash=1 replays it (demos)
};

function alreadySeen() {
  try {
    return window.sessionStorage.getItem(SPLASH_CONFIG.storageKey) === "1";
  } catch {
    return false; // storage blocked (private mode): just show it
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(SPLASH_CONFIG.storageKey, "1");
  } catch {
    /* ignore */
  }
}

function replayRequested() {
  try {
    return new URLSearchParams(window.location.search).has(SPLASH_CONFIG.replayQueryParam);
  } catch {
    return false;
  }
}

/**
 * <SplashScreen onFinish={() => ...} replay={false} />
 * replay: show it even if it already played this session (demo/debug).
 */
export default function SplashScreen({ onFinish, replay = false }) {
  const [show] = useState(() => replay || replayRequested() || !alreadySeen());
  const [done, setDone] = useState(false);
  const rootRef = useRef(null);
  const wordRef = useRef(null);

  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    onFinish?.();
  }, [onFinish]);

  // Centre the mascot on its own: shift it right by half of (wordmark + gap).
  useLayoutEffect(() => {
    if (!show || !rootRef.current || !wordRef.current) return;
    const shift = (wordRef.current.offsetWidth + SPLASH_CONFIG.gapPx) / 2;
    rootRef.current.style.setProperty("--mmr-shift", `${shift}px`);
  }, [show]);

  useEffect(() => {
    if (!show) {
      onFinish?.();
      return undefined;
    }
    markSeen();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? SPLASH_CONFIG.reducedDurationMs : SPLASH_CONFIG.durationMs;
    const safety = setTimeout(finish, total + SPLASH_CONFIG.safetyMarginMs);
    return () => clearTimeout(safety);
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!show || done) return null;

  return (
    <div
      ref={rootRef}
      className="mmr-splash"
      style={{ "--mmr-gap": `${SPLASH_CONFIG.gapPx}px` }}
      role="status"
      aria-busy="true"
      aria-label="Loading MyMakanRoute"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) finish();
      }}
      onClick={finish} // tap to skip
    >
      <div className="mmr-splash__glow" aria-hidden="true" />
      <div className="mmr-splash__stack" aria-hidden="true">
        <div className="mmr-splash__row">
          <div className="mmr-splash__mascot">
            <img src={mascotUrl} alt="" draggable="false" />
          </div>
          <div className="mmr-splash__word-clip" ref={wordRef}>
            <span className="mmr-splash__word">
              My<span className="mmr-splash__accent">Makan</span>Route
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
