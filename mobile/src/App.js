// MyMakanRoute mobile app (React Native + Expo): providers and navigation.
// The web twins are web/src/main.jsx (providers) and web/src/App.jsx (routes).
// Same four modules and the same look as the web app in web/. With no EXPO_PUBLIC_API_URL
// it runs in demo mode: the 55 SAMPLE places and all the logic (hidden gem rule, Dijkstra,
// ACO, DBSCAN, suggestions) run on the phone, like the GitHub Pages web demo.

import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import {
  useFonts,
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
  const [fontsLoaded] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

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
          </Stack.Navigator>
        </NavigationContainer>
        </TripBasketProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
