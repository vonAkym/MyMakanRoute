// MyMakanRoute mobile app (React Native + Expo): providers and navigation.
// The web twins are web/src/main.jsx (providers) and web/src/App.jsx (routes).
// Same four modules and the same look as the web app in web/. With no EXPO_PUBLIC_API_URL
// it runs in demo mode: the 55 SAMPLE places and all the logic (hidden gem rule, Dijkstra,
// ACO, DBSCAN, suggestions) run on the phone, like the GitHub Pages web demo.
// Start-up: native splash (app.json) -> fonts load -> AnimatedSplashScreen plays over the app.

import { useCallback, useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import * as Font from "expo-font";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

import { colors, fonts } from "./styles/theme";
import { AuthProvider } from "./context/AuthContext";
import { TripBasketProvider, useTripBasket } from "./context/TripBasketContext";
import HomePage from "./pages/HomePage";
import FoodDiscoveryPage from "./pages/FoodDiscoveryPage";
import PlaceDetailPage from "./pages/PlaceDetailPage";
import ItineraryPlannerPage from "./pages/ItineraryPlannerPage";
import PastFoodHoppingPage from "./pages/PastFoodHoppingPage";
import FoodStallsAnalyticsPage from "./pages/FoodStallsAnalyticsPage";
import LoginPage from "./pages/LoginPage";
import RegistrationPage from "./pages/RegistrationPage";
import ProfilePreferencePage from "./pages/ProfilePreferencePage";
import ScreensDemoPage from "./pages/ScreensDemoPage";
import AnimatedSplashScreen from "./components/AnimatedSplashScreen";

// Keep the native splash (app.json, expo-splash-screen) up until the first frame is ready.
// Called here, outside any component, so it runs before React renders anything.
SplashScreen.preventAutoHideAsync().catch(() => {});
// Cross-fade the native splash out (the animated splash under it looks identical).
SplashScreen.setOptions?.({ duration: 200, fade: true });

const FONT_TIMEOUT_MS = 4000; // never wait longer than this for fonts

// Fails after `ms` so a stuck load can never keep the app on the splash.
function timeout(ms, what) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(`${what} took over ${ms} ms`)), ms));
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    border: colors.border,
    primary: colors.primary,
    text: colors.foreground,
  },
};

// Bottom tabs, the same five as the web app's phone layout.
const TABS = [
  { name: "Discover", component: FoodDiscoveryPage, icon: "search", label: "DISCOVER" },
  { name: "Trip", component: ItineraryPlannerPage, icon: "git-commit", label: "TRIP" },
  { name: "Trips", component: PastFoodHoppingPage, icon: "clock", label: "MY TRIPS" },
  { name: "Analytics", component: FoodStallsAnalyticsPage, icon: "bar-chart-2", label: "ANALYTICS" },
  { name: "Profile", component: ProfilePreferencePage, icon: "user", label: "PROFILE" },
];

function Tabs() {
  const { places } = useTripBasket();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.foreground,
        tabBarInactiveTintColor: colors.subtle,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 10, letterSpacing: 1 },
      }}
    >
      {TABS.map((t) => (
        <Tab.Screen
          key={t.name}
          name={t.name}
          component={t.component}
          options={{
            tabBarLabel: t.label,
            tabBarIcon: ({ color }) => <Feather name={t.icon} size={22} color={color} />,
            tabBarBadge: t.name === "Trip" && places.length > 0 ? places.length : undefined,
            tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.onPrimary, fontFamily: fonts.bold },
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  // Prepare everything the first screen needs. finally{} always runs, so the app can
  // never freeze on the splash: if fonts fail, the app starts with the system font.
  useEffect(() => {
    let cancelled = false;
    async function prepare() {
      try {
        await Promise.race([
          Font.loadAsync({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold }),
          timeout(FONT_TIMEOUT_MS, "Loading fonts"),
        ]);
        // Login is demo mode for now (AuthContext reads it synchronously). When Phase 2B adds
        // /api/auth/refresh, await the session restore here too, inside the same try.
      } catch (error) {
        console.warn("Startup:", error?.message ?? error);
      } finally {
        if (!cancelled) setAppReady(true);
        // Last safety net: the animated splash hides the native one sooner, normally.
        setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 3000);
      }
    }
    prepare();
    return () => {
      cancelled = true;
    };
  }, []);

  // AnimatedSplashScreen calls this once its first frame matches the native splash.
  const hideNativeSplash = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  if (!appReady) return null; // the native splash still covers the screen

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <TripBasketProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="light" />
          <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="Home" component={HomePage} />
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="PlaceDetail" component={PlaceDetailPage} options={{ presentation: "modal" }} />
            <Stack.Screen name="Login" component={LoginPage} />
            <Stack.Screen name="Register" component={RegistrationPage} />
            <Stack.Screen name="ScreensDemo" component={ScreensDemoPage} />
          </Stack.Navigator>
        </NavigationContainer>
        </TripBasketProvider>
      </AuthProvider>
      {/* Plays over the app while the app renders underneath (non-blocking). */}
      {!splashDone && (
        <AnimatedSplashScreen onReady={hideNativeSplash} onFinish={() => setSplashDone(true)} />
      )}
    </SafeAreaProvider>
  );
}
