// Food Discovery: Food Place Visualisation, one place in full.
// The web twin is the PlaceDetailDrawer.jsx component; on the phone it is its own page.

import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { colors, space } from "../styles/theme";
import { capitalise, formatDistance, formatHalal, formatOpeningHours, formatPrice, formatRating } from "../lib/format";
import { getFoodPlace } from "../api/foodDiscovery";
import { useTripBasket } from "../context/TripBasketContext";
import { Button, Note, Txt } from "../components/ui";
import LabelBadge from "../components/LabelBadge";

export default function PlaceDetailPage({ route, navigation }) {
  const { id, distanceM } = route.params;
  const { hasPlace, addPlace, isFull } = useTripBasket();
  const [place, setPlace] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getFoodPlace(id)
      .then((data) => setPlace({ ...data.place, distanceM }))
      .catch((e) => setError(e.message));
  }, [id, distanceM]);

  const added = place && hasPlace(place.id);
  const rows = place
    ? [
        ["Cuisine", capitalise(place.cuisine)],
        ["Area", place.area],
        ["Rating", place.avgRating == null ? "No rating" : `${formatRating(place.avgRating)} from ${place.reviewCount} reviews (sample, invented)`],
        ["Price", formatPrice(place.priceLevel).text],
        ["Halal", formatHalal(place.isHalal)],
        ["Diet", place.dietary?.length ? place.dietary.map(capitalise).join(", ") : null],
        ["Distance", distanceM != null ? `${formatDistance(distanceM)} from search point` : null],
      ].filter(([, v]) => v)
    : [];
  const hours = place ? formatOpeningHours(place.openingHours) : [];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={styles.head}>
          <Txt weight="bold" style={styles.title}>
            {place ? place.name.toUpperCase() : ""}
          </Txt>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => navigation.goBack()} style={styles.close}>
            <Feather name="x" size={20} color={colors.foreground} />
          </Pressable>
        </View>
        {error ? <Note icon="alert-circle">{error}</Note> : null}
        {!place && !error ? <ActivityIndicator color={colors.primary} /> : null}
        {place ? (
          <>
            <LabelBadge label={place.label} />
            <View style={{ marginTop: space.md }}>
              {rows.map(([k, v]) => (
                <View key={k} style={styles.row}>
                  <Txt weight="semibold" style={styles.key}>
                    {k}
                  </Txt>
                  <Txt style={styles.val}>{v}</Txt>
                </View>
              ))}
            </View>
            <View style={[styles.row, { marginTop: space.md, gap: 8 }]}>
              <Feather name="clock" size={16} color={colors.foreground} />
              <Txt weight="semibold">Opening hours</Txt>
            </View>
            {hours.length > 0 ? (
              hours.map((h) => (
                <View key={h.day} style={styles.hourRow}>
                  <Txt weight="semibold" style={{ fontSize: 14 }}>
                    {h.day}
                  </Txt>
                  <Txt style={{ fontSize: 14, color: h.text === "Closed" ? colors.muted : colors.foreground }}>{h.text}</Txt>
                </View>
              ))
            ) : (
              <Txt style={{ color: colors.muted }}>Opening hours unknown.</Txt>
            )}
            <Button
              title={added ? "In your trip" : "Add to trip"}
              icon={added ? "check" : "plus"}
              disabled={added || isFull}
              onPress={() => addPlace(place)}
              style={{ marginTop: space.lg }}
            />
            {added ? (
              <Button
                title="Go to trip"
                variant="outline"
                icon="navigation"
                onPress={() => navigation.navigate("Tabs", { screen: "Trip" })}
                style={{ marginTop: 12 }}
              />
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, letterSpacing: 2.4 },
  close: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.inputBorder, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 5 },
  key: { width: 90, fontSize: 14, color: colors.muted },
  val: { flex: 1, fontSize: 14 },
  hourRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.border },
});
