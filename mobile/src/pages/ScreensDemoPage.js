// Demo screen: preview the animated splash and both loading screen variants.
// Not a module page: it is for demos (SRD presentation teaser) and for tuning the motion.
// Opened from the "Preview splash and loader" link on HomePage, shown in development only.
// The web twin is web/src/pages/ScreensDemoPage.jsx (/demo/screens).

import { useState } from "react";
import { Button, Card, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";
import AnimatedSplashScreen from "../components/AnimatedSplashScreen";
import LoadingScreen, { LOADING_MESSAGES } from "../components/LoadingScreen";
import { colors, space } from "../styles/theme";

// Stand-in for an API call that takes `ms` milliseconds.
const fakeFetch = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ScreensDemoPage({ navigation }) {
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
    <>
      <Screen navigation={navigation}>
        <PageHeader eyebrow="Demo" title="Screens demo" description="Preview the splash and the loading screen." />
        <Card title="Splash" icon="play-circle">
          <Button title="Replay splash" icon="refresh-cw" onPress={() => setSplashKey((k) => k + 1)} />
        </Card>
        <Card title="Loading screen" icon="loader" style={{ marginTop: space.md }}>
          <Button title="Fullscreen loader (5 s)" onPress={() => run("fullscreen", LOADING_MESSAGES.discover, 5000)} />
          <Button
            title="Overlay loader (4 s)"
            variant="outline"
            style={{ marginTop: space.sm }}
            onPress={() => run("overlay", LOADING_MESSAGES.route, 4000)}
          />
          <Button
            title="Fast request (80 ms, no flash)"
            variant="outline"
            style={{ marginTop: space.sm }}
            onPress={() => run("overlay", "Refreshing results...", 80)}
          />
          <Txt style={{ color: colors.subtle, fontSize: 12, marginTop: space.sm }}>
            Requests under 150 ms never show the loader; once shown it stays at least 500 ms.
          </Txt>
        </Card>
      </Screen>

      {splashKey > 0 && <AnimatedSplashScreen key={splashKey} onFinish={() => setSplashKey(0)} />}
      <LoadingScreen visible={busy} variant={loader.variant} message={loader.message} />
    </>
  );
}
