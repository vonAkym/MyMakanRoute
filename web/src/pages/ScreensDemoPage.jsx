// Demo page (/demo/screens): preview the splash screen and both loading screen variants.
// Not a module page: it is for demos (SRD presentation teaser) and for tuning the motion.
// Not linked from the menus; open it by its address.

import { useState } from "react";
import SplashScreen from "../components/SplashScreen";
import LoadingScreen, { LOADING_MESSAGES } from "../components/LoadingScreen";
import usePageTitle from "../hooks/usePageTitle";

// Stand-in for an API call that takes `ms` milliseconds.
const fakeFetch = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ScreensDemoPage() {
  usePageTitle("Screens demo");
  const [splashKey, setSplashKey] = useState(0);
  const [busy, setBusy] = useState(false);
  // Kept after the fetch ends, so the loader fades out in the same variant.
  const [loader, setLoader] = useState({ variant: "fullscreen", message: undefined });

  async function run(variant, message, ms) {
    setLoader({ variant, message });
    setBusy(true);
    await fakeFetch(ms);
    setBusy(false);
  }

  return (
    <div className="container page">
      <h1>Screens demo</h1>
      <p>Preview the splash screen and the loading screen. Fake requests stand in for the API.</p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "var(--space-sm)",
          marginTop: "var(--space-lg)",
        }}
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setSplashKey((k) => k + 1)}
        >
          Replay splash
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => run("fullscreen", LOADING_MESSAGES.discover, 5000)}
        >
          Fullscreen loader (5 s)
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => run("overlay", LOADING_MESSAGES.route, 4000)}
        >
          Overlay loader (4 s)
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => run("overlay", "Refreshing results...", 80)}
        >
          Fast request (80 ms, no flash)
        </button>
      </div>

      {splashKey > 0 && <SplashScreen key={splashKey} replay />}
      <LoadingScreen visible={busy} variant={loader.variant} message={loader.message} />
    </div>
  );
}
