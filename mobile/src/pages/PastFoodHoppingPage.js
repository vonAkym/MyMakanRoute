// Food Hopping: Past Food Hopping Visualisation. Saved trips, one shown on the map.
// The web twin is PastFoodHoppingPage.jsx; both use listSavedTrips() and deleteSavedTrip().

import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { colors, space } from "../styles/theme";
import { formatDateTime, formatDistance, formatDuration } from "../lib/format";
import { deleteSavedTrip, listSavedTrips } from "../api/foodHopping";
import { Button, Card, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import PlaceMap from "../components/PlaceMap";

export default function PastFoodHoppingPage({ navigation }) {
  const focused = useIsFocused();
  const [trips, setTrips] = useState([]);
  const [shownId, setShownId] = useState(null);

  const load = useCallback(() => listSavedTrips().then(setTrips), []);
  useEffect(() => {
    if (focused) load();
  }, [focused, load]);

  const remove = async (id) => {
    await deleteSavedTrip(id);
    load();
  };

  const shown = trips.find((t) => t.id === shownId) ?? trips[0];

  return (
    <Screen navigation={navigation}>
      <PageHeader eyebrow="Food Hopping" title="My trips" description="Food hops you saved. They are stored on this phone only for now." />

      {trips.length === 0 ? (
        <EmptyState
          icon="clock"
          title="No saved trips yet"
          text={'Add places to a trip, plan the route, then press "Save trip".'}
          actionTitle="Start on Discover"
          onAction={() => navigation.navigate("Discover")}
        />
      ) : (
        <>
          {trips.map((t) => {
            const on = shown?.id === t.id;
            return (
              <Pressable key={t.id} onPress={() => setShownId(t.id)} accessibilityRole="button" accessibilityState={{ selected: on }}>
                <View style={[styles.trip, on && styles.tripOn]}>
                  <Txt weight="bold" style={{ fontSize: 16 }}>
                    {t.name}
                  </Txt>
                  <Txt style={styles.meta}>Saved {formatDateTime(t.savedAt)}</Txt>
                  <View style={[styles.row, { gap: 6, marginTop: 2 }]}>
                    <Feather name={t.route.travelMode === "driving" ? "truck" : "user"} size={13} color={colors.muted} />
                    <Txt style={styles.meta}>
                      {t.route.stops.length} stops · {formatDuration(t.route.totalTimeS)} · {formatDistance(t.route.totalDistanceM)}
                    </Txt>
                  </View>
                  <View style={[styles.row, { gap: 10, marginTop: 12 }]}>
                    <Button title={on ? "Shown on map" : "Show on map"} small variant="outline" icon="map-pin" onPress={() => setShownId(t.id)} />
                    <Button title="Delete" small variant="danger" icon="trash-2" onPress={() => remove(t.id)} />
                  </View>
                </View>
              </Pressable>
            );
          })}

          {shown ? (
            <>
              <PlaceMap route={shown.route} />
              <Card title={shown.name} icon="list">
                {shown.route.stops.map((stop, i) => {
                  const leg = shown.route.legs[i];
                  return (
                    <Txt key={stop.id} style={{ marginBottom: 6 }}>
                      <Txt weight="bold">
                        {i + 1}. {stop.name}
                      </Txt>
                      <Txt style={styles.meta}>
                        {leg ? ` then ${formatDuration(leg.timeS)} (${formatDistance(leg.distanceM)}) to stop ${i + 2}` : " (last stop)"}
                      </Txt>
                    </Txt>
                  );
                })}
              </Card>
            </>
          ) : null}
        </>
      )}
      <View style={{ height: space.md }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  meta: { color: colors.muted, fontSize: 13 },
  trip: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 18, marginBottom: space.md },
  tripOn: { borderColor: colors.primary, borderWidth: 2 },
});
