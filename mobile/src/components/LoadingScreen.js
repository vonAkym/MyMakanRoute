// Reusable branded loading screen (same API as the web twin, web/src/components/LoadingScreen.jsx).
//   <LoadingScreen visible={busy} message="Optimising your food hopping route..." />
//   <LoadingScreen visible={busy} variant="overlay" message={LOADING_MESSAGES.route} />
// variant "fullscreen": opaque themed surface (first data load, route calculation).
// variant "overlay":    see-through dark backdrop over the screen (refresh results, re-plan ACO).
// message: one string, or a list of strings that rotate with a gentle cross-fade.
//
// Loop: the mascot hops in place while a three-stop route draws itself (stop, road, stop,
// road, stop), one hop per stop, then fades and starts again. Only transform and opacity are
// animated, on the UI thread (react-native-reanimated). A request that ends within 150 ms
// never shows it; once shown it stays at least 500 ms (useAntiFlicker).
// Shown in a transparent Modal, so it covers the whole screen from anywhere in the tree.

import { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Mascot from "./Mascot";
import useAntiFlicker from "../hooks/useAntiFlicker";
import { colors, fonts } from "../styles/theme";

// ---- Tuning (same values as the web CSS) ----
export const LOADING_CONFIG = {
  showDelayMs: 150, // anti-flicker: hide very fast requests completely
  minVisibleMs: 500, // anti-flicker: once shown, stay at least this long
  fadeMs: 200, // fade in / fade out
  messageEveryMs: 2400, // how long each rotating message stays
  cycleMs: 1800, // one route drawing = three hops
  hopMs: 600,
  hopHeight: 16,
  mascotHeight: { fullscreen: 88, overlay: 72 },
  routeWidth: 132,
};

// Ready-made message sets (same as the web).
export const LOADING_MESSAGES = {
  discover: ["Discovering hidden gems nearby...", "Checking opening hours...", "Ranking food stalls near you..."],
  route: [
    "Calculating shortest roads...",
    "Optimising your food hopping route...",
    "Fitting stops into opening hours...",
  ],
};

const CLAMP = "clamp";

// Route timeline, fractions of one cycle (see LoadingScreen.css on the web).
function stopStyle(p, popAt) {
  "worklet";
  const scale = interpolate(p, [popAt, popAt + 0.06, popAt + 0.08, 0.88, 1], [0, 1.15, 1, 1, 0.6], CLAMP);
  const opacity = interpolate(p, [popAt, popAt + 0.03, 0.88, 1], [0, 1, 1, 0], CLAMP);
  return { opacity, transform: [{ scale }] };
}

function roadStyle(p, from, to) {
  "worklet";
  const t = interpolate(p, [from, to], [0, 1], CLAMP);
  const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease-in-out
  return {
    opacity: interpolate(p, [0.88, 1], [1, 0], CLAMP),
    transform: [{ scaleX: eased }],
  };
}

function RotatingMessage({ text, active }) {
  const o = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    o.value = withTiming(active ? 1 : 0, { duration: 400 });
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const style = useAnimatedStyle(() => ({
    opacity: o.value,
    transform: [{ translateY: (1 - o.value) * 4 }],
  }));
  return <Animated.Text style={[styles.message, style]}>{text}</Animated.Text>;
}

export default function LoadingScreen({ visible, message, variant = "fullscreen" }) {
  const reduceMotion = useReducedMotion();
  const shown = useAntiFlicker(visible, LOADING_CONFIG);
  const [mounted, setMounted] = useState(false);
  const list = Array.isArray(message) ? message : [message ?? "Loading..."];
  const [index, setIndex] = useState(0);

  const fade = useSharedValue(0);
  const hop = useSharedValue(0); // 0 -> 1 every hopMs
  const cycle = useSharedValue(0); // 0 -> 1 every cycleMs
  const calm = useSharedValue(1); // reduced motion: mascot opacity

  // Fade in when shown, fade out then unmount when hidden.
  useEffect(() => {
    if (shown) {
      setMounted(true);
      fade.value = withTiming(1, { duration: LOADING_CONFIG.fadeMs, easing: Easing.out(Easing.cubic) });
    } else {
      fade.value = withTiming(0, { duration: LOADING_CONFIG.fadeMs }, (ok) => {
        "worklet";
        if (ok) runOnJS(setMounted)(false);
      });
    }
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  // Loops run only while mounted.
  useEffect(() => {
    if (!mounted) return undefined;
    if (reduceMotion) {
      calm.value = withRepeat(withTiming(0.55, { duration: 1600, easing: Easing.inOut(Easing.ease) }), -1, true);
    } else {
      hop.value = 0;
      cycle.value = 0;
      hop.value = withRepeat(withTiming(1, { duration: LOADING_CONFIG.hopMs, easing: Easing.linear }), -1, false);
      cycle.value = withRepeat(withTiming(1, { duration: LOADING_CONFIG.cycleMs, easing: Easing.linear }), -1, false);
    }
    return () => {
      cancelAnimation(hop);
      cancelAnimation(cycle);
      cancelAnimation(calm);
    };
  }, [mounted, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rotate the messages.
  const count = list.length;
  useEffect(() => {
    if (!mounted) {
      setIndex(0);
      return undefined;
    }
    if (count < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), LOADING_CONFIG.messageEveryMs);
    return () => clearInterval(timer);
  }, [mounted, count]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  // Hop: squash on landing (0), up at 50%, land at 88%, squash again at 100%.
  const mascotStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: calm.value, transform: [{ translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }] };
    const p = hop.value;
    const air = interpolate(p, [0.15, 0.88], [0, 1], CLAMP);
    const y = -LOADING_CONFIG.hopHeight * Math.sin(Math.PI * air);
    const scaleX = interpolate(p, [0, 0.15, 0.5, 0.88, 1], [1.06, 1, 0.98, 1, 1.06], CLAMP);
    const scaleY = interpolate(p, [0, 0.15, 0.5, 0.88, 1], [0.92, 1, 1.03, 1, 0.92], CLAMP);
    return { opacity: 1, transform: [{ translateY: y }, { scaleX }, { scaleY }] };
  });
  const shadowStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 0.5, transform: [{ scaleX: 1 }] };
    const lift = Math.sin(Math.PI * interpolate(hop.value, [0.15, 0.88], [0, 1], CLAMP));
    return { opacity: 0.5 - 0.25 * lift, transform: [{ scaleX: 1.05 - 0.35 * lift }] };
  });

  const still = { opacity: 1, transform: [{ scale: 1 }] };
  const stillRoad = { opacity: 1, transform: [{ scaleX: 1 }] };
  const stop1 = useAnimatedStyle(() => (reduceMotion ? still : stopStyle(cycle.value, 0)));
  const road1 = useAnimatedStyle(() => (reduceMotion ? stillRoad : roadStyle(cycle.value, 0.08, 0.3)));
  const stop2 = useAnimatedStyle(() => (reduceMotion ? still : stopStyle(cycle.value, 0.33)));
  const road2 = useAnimatedStyle(() => (reduceMotion ? stillRoad : roadStyle(cycle.value, 0.41, 0.63)));
  const stop3 = useAnimatedStyle(() => (reduceMotion ? still : stopStyle(cycle.value, 0.66)));

  if (!mounted) return null;

  const mascotHeight = LOADING_CONFIG.mascotHeight[variant] ?? LOADING_CONFIG.mascotHeight.fullscreen;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
      <Animated.View
        style={[StyleSheet.absoluteFill, variant === "overlay" ? styles.overlay : styles.fullscreen, rootStyle]}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={list[0]}
        accessibilityState={{ busy: true }}
        accessibilityLiveRegion="polite"
      >
        {variant === "fullscreen" ? <View style={styles.glow} pointerEvents="none" /> : null}

        <Animated.View style={[{ transformOrigin: "50% 100%" }, mascotStyle]}>
          <Mascot height={mascotHeight} />
        </Animated.View>
        <Animated.View style={[styles.shadow, { width: mascotHeight * 0.5 }, shadowStyle]} />

        <View style={styles.route}>
          <Animated.View style={[styles.stop, stop1]} />
          <Animated.View style={[styles.road, road1]} />
          <Animated.View style={[styles.stop, stop2]} />
          <Animated.View style={[styles.road, road2]} />
          <Animated.View style={[styles.stop, styles.destination, stop3]} />
        </View>

        <View style={styles.messages} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {list.map((text, i) => (
            <RotatingMessage key={text} text={text} active={i === index % count} />
          ))}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fullscreen: {
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    backgroundColor: "rgba(11, 11, 11, 0.78)", // background at 78%: the screen shows through
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 2,
    height: 2,
    borderRadius: 1,
    boxShadow: "0 0 160px 130px rgba(232, 135, 58, 0.14)",
  },
  shadow: {
    height: 8,
    marginTop: 2,
    borderRadius: 999,
    backgroundColor: "#000",
  },
  route: {
    width: LOADING_CONFIG.routeWidth,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },
  stop: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  destination: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  road: {
    flex: 1,
    height: 3,
    marginHorizontal: 4,
    borderRadius: 999,
    backgroundColor: colors.primary,
    transformOrigin: "0% 50%", // draws from left to right
  },
  messages: {
    marginTop: 16,
    minHeight: 20,
    width: 280,
    alignItems: "center",
  },
  message: {
    position: "absolute",
    width: "100%",
    textAlign: "center",
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
});
