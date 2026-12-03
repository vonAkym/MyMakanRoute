// Animated splash: takes over from the native splash (expo-splash-screen, configured in
// app.json) without a visible jump. The native splash shows the same mascot, same size, on the
// same #0b0b0b background, so the first frame here looks identical. Then (timing matched to
// the splash reference video, about 6.5 s in total counting the native splash):
//   1. the mascot waits alone while the orange glow fades in
//   2. the mascot slides left while "MyMakanRoute" slides out from behind it
//   3. hold, then the wordmark slides back behind the mascot, which waits alone again
//   4. the mascot zooms towards the viewer and fades, revealing the app underneath
// Only transform and opacity are animated (react-native-reanimated, UI thread).
// The app renders underneath while this plays, so loading is never blocked.
// The web twin is web/src/components/SplashScreen.jsx.

import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Mascot, { MASCOT_ASPECT } from "./Mascot";
import { colors, fonts } from "../styles/theme";

// ---- Tuning ----
// MASCOT_HEIGHT must match app.json: expo-splash-screen imageWidth 140 on a 560 px square
// icon whose mascot is 520 px tall -> 520 / 560 x 140 = 130.
export const SPLASH = {
  mascotHeight: 130,
  gap: 14, // space between mascot and wordmark
  wordSize: 24, // wordmark font size
  // Timeline (ms from the hand-off), measured from the reference video. In the reference the
  // logo appears at 1.05 s; here the native splash already shows the mascot, so these times
  // are the reference times minus 1050 ms.
  reveal: { at: 1550, ms: 400 }, // mascot alone until here (reference 2.6-3.0 s)
  retract: { at: 3400, ms: 200 }, // hold, then slide back (reference 4.45-4.65 s)
  zoom: { at: 5200, ms: 170, toScale: 3 }, // mascot alone again, then zoom (reference 6.25 s)
  fly: { ms: 80, toScale: 9 }, // last burst + fade
  background: { at: 5250, ms: 200 }, // ends at 5450 ms (+ ~1 s native splash = ~6.5 s)
  reduced: { hold: 400, fade: 400 }, // reduced motion: hold, then fade out
  readyTimeoutMs: 1500, // start anyway if the image/text never report back
  safetyMs: 8000, // onFinish always fires by then
};

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.22, 1, 0.36, 1);
const accelerate = Easing.bezier(0.32, 0, 0.67, 0);

export default function AnimatedSplashScreen({ onReady, onFinish }) {
  const reduceMotion = useReducedMotion();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [wordWidth, setWordWidth] = useState(0);
  const started = useRef(false);
  const finished = useRef(false);

  const rowX = useSharedValue(0);
  const wordX = useSharedValue(-400);
  const wordO = useSharedValue(0);
  const mascotS = useSharedValue(1);
  const mascotO = useSharedValue(1);
  const glowO = useSharedValue(0);
  const bgO = useSharedValue(1);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onFinish?.();
  }, [onFinish]);

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    onReady?.(); // hide the native splash: this view now looks exactly like it

    const done = (ok) => {
      "worklet";
      if (ok) runOnJS(finish)();
    };

    if (reduceMotion || wordWidth === 0) {
      bgO.value = withDelay(SPLASH.reduced.hold, withTiming(0, { duration: SPLASH.reduced.fade }, done));
      return;
    }

    const shift = (wordWidth + SPLASH.gap) / 2;
    const hidden = -wordWidth * 1.1;
    const { reveal, retract, zoom, fly, background } = SPLASH;
    const holdAfterReveal = retract.at - (reveal.at + reveal.ms);

    glowO.value = withSequence(
      withTiming(1, { duration: 400, easing: out }),
      withDelay(background.at - 400, withTiming(0, { duration: background.ms })),
    );
    wordX.value = hidden;
    rowX.value = withSequence(
      withDelay(reveal.at, withTiming(-shift, { duration: reveal.ms, easing: inOut })),
      withDelay(holdAfterReveal, withTiming(0, { duration: retract.ms, easing: inOut })),
    );
    wordX.value = withSequence(
      withDelay(reveal.at, withTiming(0, { duration: reveal.ms, easing: inOut })),
      withDelay(holdAfterReveal, withTiming(hidden, { duration: retract.ms, easing: inOut })),
    );
    wordO.value = withSequence(
      withDelay(reveal.at, withTiming(1, { duration: reveal.ms })),
      withDelay(holdAfterReveal, withTiming(0, { duration: retract.ms })),
    );
    mascotS.value = withSequence(
      withDelay(zoom.at, withTiming(zoom.toScale, { duration: zoom.ms, easing: accelerate })),
      withTiming(fly.toScale, { duration: fly.ms, easing: Easing.linear }),
    );
    mascotO.value = withDelay(zoom.at + zoom.ms, withTiming(0, { duration: fly.ms }));
    bgO.value = withDelay(background.at, withTiming(0, { duration: background.ms }, done));
  }, [reduceMotion, wordWidth, finish, onReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Start once the mascot image is decoded and the wordmark is measured.
  useEffect(() => {
    if (imageLoaded && wordWidth > 0) start();
  }, [imageLoaded, wordWidth, start]);

  // Never get stuck: start anyway after readyTimeoutMs, finish anyway after safetyMs.
  useEffect(() => {
    const ready = setTimeout(start, SPLASH.readyTimeoutMs);
    const safety = setTimeout(finish, SPLASH.safetyMs);
    return () => {
      clearTimeout(ready);
      clearTimeout(safety);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const bgStyle = useAnimatedStyle(() => ({ opacity: bgO.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowO.value }));
  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: rowX.value }] }));
  const mascotStyle = useAnimatedStyle(() => ({
    opacity: mascotO.value,
    transform: [{ scale: mascotS.value }],
  }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: wordO.value,
    transform: [{ translateX: wordX.value }],
  }));

  const mascotWidth = SPLASH.mascotHeight * MASCOT_ASPECT;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, bgStyle]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading MyMakanRoute"
    >
      <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none" />

      {/* Full-width row; the mascot sits exactly at the centre, like the native splash. */}
      <Animated.View style={[styles.row, rowStyle]}>
        <Animated.View style={[styles.mascot, mascotStyle]}>
          <Mascot height={SPLASH.mascotHeight} onLoadEnd={() => setImageLoaded(true)} />
        </Animated.View>
        <View style={[styles.wordClip, { marginLeft: mascotWidth / 2 + SPLASH.gap }]} pointerEvents="none">
          <Animated.Text
            numberOfLines={1}
            style={[styles.word, wordStyle]}
            onLayout={(e) => setWordWidth(e.nativeEvent.layout.width)}
          >
            My<Text style={styles.accent}>Makan</Text>Route
          </Animated.Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    zIndex: 100,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 2,
    height: 2,
    borderRadius: 1,
    // Soft orange light behind the mascot (tokens: --color-primary-glow = primary at 14%).
    boxShadow: "0 0 180px 150px rgba(232, 135, 58, 0.14)",
  },
  row: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  mascot: {
    zIndex: 1, // the wordmark slides out from behind it
    transformOrigin: "50% 42%", // the face: the zoom flies "through" it
  },
  wordClip: {
    position: "absolute",
    left: "50%",
    width: 280, // wider than the wordmark; the text slides inside it
    overflow: "hidden",
    alignItems: "flex-start",
  },
  word: {
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: SPLASH.wordSize,
    letterSpacing: -0.2,
  },
  accent: {
    color: colors.primary,
  },
});
