// Landing page: the promise and the two ways in (same copy as the web HomePage hero).

import { StyleSheet, View } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, space } from "../styles/theme";
import { Button, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";

const FEATURES = [
  { icon: "diamond-stone", title: "Hidden Gems", text: "Highly rated, less crowded" },
  { icon: "map-marker-path", title: "Smart Routes", text: "Shortest walk between stops" },
  { icon: "chart-bar", title: "Food Insights", text: "See how Penang eats" },
];

export default function HomePage({ navigation }) {
  return (
    <Screen navigation={navigation}>
      <View style={styles.eyebrowRow}>
        <View style={styles.dash} />
        <Txt weight="semibold" style={styles.eyebrow}>
          MALAYSIA&apos;S FOOD GUIDE
        </Txt>
      </View>
      <Txt weight="bold" style={styles.hero}>
        Find Hidden Gems. Plan Your <Txt weight="bold" style={[styles.hero, { color: colors.primary }]}>Food Trip</Txt>
      </Txt>
      <Txt style={styles.lead}>
        Discover well-loved local stalls near Penang&apos;s famous spots, then let MyMakanRoute plan the
        shortest walk between them.
      </Txt>
      <Button title="Start hopping" onPress={() => navigation.navigate("Tabs", { screen: "Trip" })} style={{ marginTop: space.lg }} />
      <Button title="See places" variant="outline" onPress={() => navigation.navigate("Tabs", { screen: "Discover" })} style={{ marginTop: 12 }} />

      <View style={styles.plate}>
        <MaterialCommunityIcons name="silverware-fork-knife" size={64} color={colors.primary} />
        <Txt weight="bold" style={{ fontSize: 13, letterSpacing: 2, color: colors.muted, marginTop: 10 }}>
          EST 2026 · PENANG
        </Txt>
      </View>

      {FEATURES.map((f) => (
        <View key={f.title} style={styles.feature}>
          <View style={styles.featureIcon}>
            <MaterialCommunityIcons name={f.icon} size={20} color={colors.primary} />
          </View>
          <View>
            <Txt weight="semibold">{f.title}</Txt>
            <Txt style={{ color: colors.muted, fontSize: 13 }}>{f.text}</Txt>
          </View>
        </View>
      ))}
      <View style={[styles.feature, { marginTop: space.md }]}>
        <Feather name="info" size={14} color={colors.subtle} />
        <Txt style={{ color: colors.subtle, fontSize: 12, flex: 1 }}>
          Demo version with 55 SAMPLE places. Ratings are invented for testing and are not real reviews.
        </Txt>
      </View>
      {__DEV__ ? (
        <Button
          title="Preview splash and loader"
          variant="outline"
          small
          icon="play-circle"
          onPress={() => navigation.navigate("ScreensDemo")}
          style={{ marginTop: space.md }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: space.md },
  dash: { width: 28, height: 2, backgroundColor: colors.primary },
  eyebrow: { color: colors.primary, fontSize: 12, letterSpacing: 2.4 },
  hero: { fontSize: 40, lineHeight: 46, marginTop: 14 },
  lead: { color: colors.muted, fontSize: 16, lineHeight: 25, marginTop: 14 },
  plate: {
    marginVertical: space.xl,
    alignSelf: "center",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.section,
    alignItems: "center",
    justifyContent: "center",
  },
  feature: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 10 },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
