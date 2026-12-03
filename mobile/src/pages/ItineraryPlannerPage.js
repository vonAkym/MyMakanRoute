// Food Hopping: Itinerary Planner (trip basket, start stop, day, start time, travel mode),
// Route Planner (Dijkstra travel times + ACO visiting order with opening hours) and
// Itinerary Review and Customisation (reorder, remove, re-plan, save).
// The web twin is ItineraryPlannerPage.jsx; both call planRoute() and saveTrip().

import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, space } from "../styles/theme";
import { MIN_TRIP_STOPS, START_TIMES } from "../lib/constants";
import { formatDistance, formatDuration, toMinutes } from "../lib/format";
import { planRoute, saveTrip } from "../api/foodHopping";
import { MAX_TRIP_STOPS, useTripBasket } from "../context/TripBasketContext";
import { Button, Card, Chip, ChipRow, Field, Label, Note, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LabelBadge from "../components/LabelBadge";
import PlaceMap from "../components/PlaceMap";
import AlgorithmComparisonCard from "../components/AlgorithmComparisonCard";
import SampleDataBanner from "../components/SampleDataBanner";
import LoadingScreen, { LOADING_MESSAGES } from "../components/LoadingScreen";

const DAYS = [
  ["mon", "Mon"],
  ["tue", "Tue"],
  ["wed", "Wed"],
  ["thu", "Thu"],
  ["fri", "Fri"],
  ["sat", "Sat"],
  ["sun", "Sun"],
];

// Today in Malaysian time (UTC+8), e.g. "sat".
function todayKey() {
  const t = new Date(Date.now() + 8 * 3600 * 1000);
  return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][t.getUTCDay()];
}
function defaultTripName() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `Food hop ${d.getDate()} ${months[d.getMonth()]}`;
}

export default function ItineraryPlannerPage({ navigation }) {
  const { places, removePlace, movePlace } = useTripBasket();
  const [startId, setStartId] = useState(null);
  const [day, setDay] = useState(todayKey);
  const [startTime, setStartTime] = useState("10:30");
  const [travelMode, setTravelMode] = useState("walking");
  const [route, setRoute] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [name, setName] = useState(defaultTripName);
  const [saved, setSaved] = useState(false);

  // The start stop must be one of the stops; a planned route is stale when the stops change.
  const basketKey = places.map((p) => p.id).join(",");
  useEffect(() => {
    if (!places.some((p) => p.id === startId)) setStartId(places[0]?.id ?? null);
    setRoute(null);
    setSaved(false);
  }, [basketKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);

  const plan = async () => {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      setRoute(await planRoute({ placeIds: places.map((p) => p.id), startPlaceId: startId, travelMode, day, startTime }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    await saveTrip({ name: name.trim() || defaultTripName(), route });
    setSaved(true);
  };

  if (places.length === 0) {
    return (
      <Screen navigation={navigation}>
        <PageHeader eyebrow="Food Hopping" title="Plan your food hop" />
        <EmptyState
          icon="git-commit"
          title="Your trip is empty"
          text={`A food hop needs at least ${MIN_TRIP_STOPS} stops (up to ${MAX_TRIP_STOPS}). Press "Add to trip" on any place in Discover.`}
          actionTitle="Find places on Discover"
          onAction={() => navigation.navigate("Discover")}
        />
      </Screen>
    );
  }

  const stops = route ? route.stops : places;

  return (
    <Screen navigation={navigation}>
      <PageHeader
        eyebrow="Food Hopping"
        title="Plan your food hop"
        description="Pick where you start and how you travel. The planner finds travel times (Dijkstra) and the best visiting order (Ant Colony Optimisation)."
      />

      <Card title="Trip settings" icon="settings">
        <Label>Start at</Label>
        <ChipRow>
          {places.map((p) => (
            <Chip key={p.id} label={p.name} selected={p.id === startId} onPress={() => setStartId(p.id)} />
          ))}
        </ChipRow>
        <View style={{ marginTop: space.md }}>
          <Label>Day</Label>
          <ChipRow>
            {DAYS.map(([key, short]) => (
              <Chip key={key} label={short} selected={key === day} onPress={() => setDay(key)} />
            ))}
          </ChipRow>
        </View>
        <View style={{ marginTop: space.md }}>
          <Label>Start time</Label>
          <ChipRow>
            {START_TIMES.map((t) => (
              <Chip key={t} label={t} selected={t === startTime} onPress={() => setStartTime(t)} />
            ))}
          </ChipRow>
          <Txt style={styles.hint}>ACO uses the opening hours: it plans an order that reaches each stall while it is open.</Txt>
        </View>
        <View style={{ marginTop: space.md, marginBottom: space.md }}>
          <Label>Travel mode</Label>
          <ChipRow>
            <Chip label="Walking" icon="user" selected={travelMode === "walking"} onPress={() => setTravelMode("walking")} />
            <Chip label="Driving" icon="truck" selected={travelMode === "driving"} onPress={() => setTravelMode("driving")} />
          </ChipRow>
        </View>
        <Button title={route ? "Re-plan with ACO" : "Plan route"} icon="navigation" onPress={plan} disabled={busy || places.length < MIN_TRIP_STOPS} />
        {places.length < MIN_TRIP_STOPS ? <Txt style={styles.hint}>Add at least {MIN_TRIP_STOPS} stops to plan a route.</Txt> : null}
        {/* Branded overlay while Dijkstra + ACO run (hidden if the answer comes back fast). */}
        <LoadingScreen visible={busy} variant="overlay" message={LOADING_MESSAGES.route} />
        {error ? <Note icon="alert-circle">{error}</Note> : null}
      </Card>

      <Card
        title={`Stops (${places.length}/${MAX_TRIP_STOPS})`}
        icon="list"
        right={
          <Pressable onPress={() => navigation.navigate("Discover")} accessibilityRole="button" style={styles.addMore}>
            <Feather name="search" size={14} color={colors.foreground} />
            <Txt weight="semibold" style={{ fontSize: 12, letterSpacing: 1.5 }}>
              ADD MORE
            </Txt>
          </Pressable>
        }
      >
        <SampleDataBanner />
        {stops.map((stop, i) => {
          const place = byId.get(stop.id) || stop;
          const leg = route?.legs[i];
          return (
            <View key={stop.id}>
              <View style={styles.stop}>
                <View style={styles.num}>
                  <Txt weight="bold" style={{ color: "#111", fontSize: 14 }}>
                    {i + 1}
                  </Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold" style={{ fontSize: 15 }}>
                    {place.name}
                  </Txt>
                  <View style={[styles.row, { gap: 6, flexWrap: "wrap", marginTop: 2 }]}>
                    {place.area ? <Txt style={styles.meta}>{place.area}</Txt> : null}
                    {stop.id === startId ? <Txt style={styles.start}>Start</Txt> : null}
                    <LabelBadge label={place.label} small />
                  </View>
                  {route && stop.arrivalTime ? (
                    <View style={[styles.row, { gap: 6, marginTop: 4 }]}>
                      <Feather name="clock" size={13} color={stop.closedOnArrival ? colors.destructive : colors.muted} />
                      <Txt style={[styles.meta, stop.closedOnArrival && { color: colors.destructive }]}>
                        Arrive {stop.arrivalTime}
                        {stop.waitS > 0 ? ` · wait ${Math.round(toMinutes(stop.waitS))} min until it opens` : ""}
                        {stop.closedOnArrival ? " · closed when you arrive" : ""}
                      </Txt>
                    </View>
                  ) : null}
                  {!route ? (
                    <View style={[styles.row, { gap: 8, marginTop: 10 }]}>
                      <IconBtn icon="arrow-up" label={`Move ${place.name} up`} disabled={i === 0} onPress={() => movePlace(stop.id, -1)} />
                      <IconBtn icon="arrow-down" label={`Move ${place.name} down`} disabled={i === stops.length - 1} onPress={() => movePlace(stop.id, 1)} />
                      <IconBtn icon="trash-2" label={`Remove ${place.name}`} danger onPress={() => removePlace(stop.id)} />
                    </View>
                  ) : null}
                </View>
              </View>
              {leg ? (
                <View style={[styles.row, styles.leg]}>
                  <Feather name={route.travelMode === "driving" ? "truck" : "user"} size={13} color={colors.muted} />
                  <Txt style={styles.meta}>
                    {formatDuration(leg.timeS)} · {formatDistance(leg.distanceM)}
                  </Txt>
                </View>
              ) : null}
            </View>
          );
        })}
        {route ? <Button title="Edit stops" variant="outline" small icon="edit-2" onPress={() => setRoute(null)} style={{ marginTop: space.md }} /> : null}
      </Card>

      {route ? (
        <>
          <Card title="Your route" icon="map">
            <View style={styles.stats}>
              <Mini label="Total time" value={formatDuration(route.totalTimeS)} />
              <Mini label="Distance" value={formatDistance(route.totalDistanceM)} />
              <Mini label="Stops" value={String(route.stops.length)} />
              <Mini label="Trip ends" value={route.schedule?.endTime ?? "-"} />
            </View>
            <Txt style={styles.hint}>
              Total time is {route.travelMode} time only. The timetable adds {route.schedule?.visitMinutes ?? 30} min of eating at
              each stop and any waiting until a stall opens, starting at {route.schedule?.startTime}. Open route: it starts at
              stop 1 and does not return.
            </Txt>
            <View style={{ marginTop: space.md }}>
              <Field label="Trip name" value={name} onChangeText={(t) => { setName(t); setSaved(false); }} autoCapitalize="sentences" />
            </View>
            <Button title={saved ? "Saved" : "Save trip"} variant="outline" icon={saved ? "check" : "save"} disabled={saved} onPress={save} />
            {saved ? <Button title="See my trips" small icon="clock" onPress={() => navigation.navigate("Trips")} style={{ marginTop: 10 }} /> : null}
            <Txt style={styles.hint}>Trips are saved on this phone only for now. Saving to your account comes in a later version.</Txt>
          </Card>

          <PlaceMap route={route} />
          <AlgorithmComparisonCard comparison={route.comparison} />
        </>
      ) : null}
    </Screen>
  );
}

function IconBtn({ icon, label, onPress, disabled, danger }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconBtn, danger && { borderColor: colors.destructive }, disabled && { opacity: 0.35 }]}
    >
      <Feather name={icon} size={16} color={danger ? colors.destructive : colors.foreground} />
    </Pressable>
  );
}

function Mini({ label, value }) {
  return (
    <View style={styles.mini}>
      <Txt style={{ color: colors.muted, fontSize: 12 }}>{label}</Txt>
      <Txt weight="bold" style={{ fontSize: 18 }}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  hint: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  meta: { color: colors.muted, fontSize: 13 },
  start: { color: colors.secondary, borderColor: colors.secondary, borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, fontSize: 11 },
  addMore: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 },
  stop: { flexDirection: "row", gap: 12, backgroundColor: colors.raised, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.border },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginTop: 2 },
  leg: { gap: 6, paddingVertical: 8, paddingLeft: 24, borderLeftWidth: 2, borderLeftColor: colors.primary, marginLeft: 26 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.inputBorder, alignItems: "center", justifyContent: "center" },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  mini: { flexBasis: "47%", flexGrow: 1, backgroundColor: colors.raised, borderRadius: 10, padding: 10 },
});
