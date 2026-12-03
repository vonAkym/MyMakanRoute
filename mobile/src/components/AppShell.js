// App frame for every page: safe area, top bar (logo + Log in / name) and scrolling content.
// The web twin is AppShell.jsx; the bottom tabs live in src/App.js.

import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { colors } from "../styles/theme";
import { useAuth } from "../context/AuthContext";
import BrandMark from "./BrandMark";
import { s, Txt } from "./ui";

// Top bar on every screen: logo (to the landing page) and Log in / the user's name.
export function AppHeader({ navigation }) {
  const { user } = useAuth();
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="link" accessibilityLabel="MyMakanRoute home" onPress={() => navigation.navigate("Home")}>
        <BrandMark />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate(user ? "Tabs" : "Login", user ? { screen: "Profile" } : undefined)}
        style={[s.row, s.headerBtn]}
      >
        <Feather name={user ? "user" : "log-in"} size={16} color={colors.foreground} />
        <Txt weight="medium" style={s.headerBtnText} numberOfLines={1}>
          {user ? user.displayName.toUpperCase() : "LOG IN"}
        </Txt>
      </Pressable>
    </View>
  );
}

// Page frame: safe area, top bar, scrolling content.
export function Screen({ navigation, children, scroll = true, header = true }) {
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      {header && <AppHeader navigation={navigation} />}
      <Body
        style={{ flex: 1 }}
        contentContainerStyle={scroll ? s.content : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {scroll ? children : <View style={[s.content, { flex: 1 }]}>{children}</View>}
      </Body>
    </SafeAreaView>
  );
}
