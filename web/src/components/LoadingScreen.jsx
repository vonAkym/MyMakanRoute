// Reusable branded loading screen.
//   <LoadingScreen visible={busy} message="Optimising your food hopping route..." />
//   <LoadingScreen visible={busy} variant="overlay" message={ROUTE_MESSAGES} />
// variant "fullscreen": opaque themed surface (page changes, first data load, route calculation).
// variant "overlay":    see-through blurred backdrop over the page (refresh results, re-plan ACO).
// message: one string, or a list of strings that rotate with a gentle cross-fade.
//
// Loop (from the loading reference video: a mark that builds itself piece by piece): the
// mascot hops in place while a three-stop route draws itself, stop, road, stop, road, stop,
// one hop per stop, then fades and starts again. The timeline lives in LoadingScreen.css.
// A request that ends within 150 ms never shows the loader, and once shown it stays at least
// 500 ms (useAntiFlicker). The mobile twin is mobile/src/components/LoadingScreen.js.

import { useEffect, useState } from "react";
import mascotUrl from "../assets/mascot.svg";
import useAntiFlicker from "../hooks/useAntiFlicker";
import "./LoadingScreen.css";

// ---- Tuning (the loop timings are in LoadingScreen.css: --mmr-cycle and --mmr-hop) ----
export const LOADING_CONFIG = {
  showDelayMs: 150, // anti-flicker: hide very fast requests completely
  minVisibleMs: 500, // anti-flicker: once shown, stay at least this long
  fadeMs: 200, // fade in / fade out (keep in step with --mmr-fade in the CSS)
  messageEveryMs: 2400, // how long each rotating message stays
};

// Ready-made message sets.
export const LOADING_MESSAGES = {
  discover: [
    "Discovering hidden gems nearby...",
    "Checking opening hours...",
    "Ranking food stalls near you...",
  ],
  route: [
    "Calculating shortest roads...",
    "Optimising your food hopping route...",
    "Fitting stops into opening hours...",
  ],
};

// Rotating status lines. Lives inside the loader, so it restarts at the first line each time.
function LoadingMessages({ list }) {
  const [index, setIndex] = useState(0);
  const count = list.length;

  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % count),
      LOADING_CONFIG.messageEveryMs,
    );
    return () => clearInterval(timer);
  }, [count]);

  return (
    <div className="mmr-loading__messages">
      {list.map((text, i) => (
        <p key={text} className="mmr-loading__message" data-active={i === index % count}>
          {text}
        </p>
      ))}
    </div>
  );
}

export default function LoadingScreen({ visible, message, variant = "fullscreen" }) {
  const shown = useAntiFlicker(visible, LOADING_CONFIG);
  // Stays mounted after `shown` turns false until the fade-out animation ends.
  const [mounted, setMounted] = useState(shown);
  if (shown && !mounted) setMounted(true);

  if (!mounted) return null;
  const list = Array.isArray(message) ? message : [message ?? "Loading..."];

  return (
    <div
      className={`mmr-loading mmr-loading--${variant}`}
      data-state={shown ? "open" : "closing"}
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={list[0]}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && !shown) setMounted(false);
      }}
    >
      <div className="mmr-loading__stage" aria-hidden="true">
        <div className="mmr-loading__hopper">
          <div className="mmr-loading__mascot">
            <img src={mascotUrl} alt="" draggable="false" />
          </div>
          <div className="mmr-loading__shadow" />
        </div>

        <div className="mmr-loading__route">
          <span className="mmr-loading__stop mmr-loading__stop--1" />
          <span className="mmr-loading__road mmr-loading__road--1" />
          <span className="mmr-loading__stop mmr-loading__stop--2" />
          <span className="mmr-loading__road mmr-loading__road--2" />
          <span className="mmr-loading__stop mmr-loading__stop--3" />
        </div>

        <LoadingMessages list={list} />
      </div>
    </div>
  );
}
