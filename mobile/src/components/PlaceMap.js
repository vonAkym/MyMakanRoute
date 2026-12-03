// Map for Food Place Visualisation and the Route Planner (react-native-maps, works in Expo Go).
// The web twin is PlaceMap.jsx (Leaflet). `route` is a planned route from api/foodHopping.js.
// Hidden gems are orange, Popular places cyan, others grey; route stops are numbered.

import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Circle, Marker, Polyline } from "react-native-maps";
import { colors, fonts } from "../styles/theme";
import { LABEL_HIDDEN_GEM, LABEL_POPULAR } from "../lib/constants";
import { Txt } from "./ui";

const pinColor = (label) =>
  label === LABEL_HIDDEN_GEM ? colors.primary : label === LABEL_POPULAR ? colors.secondary : colors.chartNone;

function regionFor(points, centre) {
  const all = centre ? [...points, centre] : points;
  if (all.length === 0) return { latitude: 5.4145, longitude: 100.3292, latitudeDelta: 0.03, longitudeDelta: 0.03 };
  const lats = all.map((p) => p.lat);
  const lngs = all.map((p) => p.lng);
  const pad = 1.4;
  return {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    latitudeDelta: Math.max(0.008, (Math.max(...lats) - Math.min(...lats)) * pad),
    longitudeDelta: Math.max(0.008, (Math.max(...lngs) - Math.min(...lngs)) * pad),
  };
}

export default function PlaceMap({ places = [], centre, radiusM, route, onPressPlace, height = 300 }) {
  const stops = route ? route.stops : [];
  // Re-centre only when the places, centre or route change.
  const region = useMemo(
    () => regionFor(route ? route.stops : places, route ? null : centre),
    [places, centre, route],
  );

  return (
    <View style={[styles.wrap, { height }]}>
      <MapView style={StyleSheet.absoluteFill} initialRegion={region} key={JSON.stringify(region)} userInterfaceStyle="dark">
        {centre && radiusM ? (
          <Circle
            center={{ latitude: centre.lat, longitude: centre.lng }}
            radius={radiusM}
            strokeColor="rgba(232,135,58,0.8)"
            fillColor="rgba(232,135,58,0.08)"
          />
        ) : null}
        {!route &&
          places.map((p) => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.lat, longitude: p.lng }}
              title={p.name}
              description={p.label || "No label"}
              pinColor={pinColor(p.label)}
              onCalloutPress={() => onPressPlace?.(p)}
            />
          ))}
        {route &&
          route.legs.map((leg) => (
            <Polyline
              key={`${leg.fromId}-${leg.toId}`}
              coordinates={leg.path.map(([lat, lng]) => ({ latitude: lat, longitude: lng }))}
              strokeColor="#3b82f6"
              strokeWidth={4}
            />
          ))}
        {route &&
          stops.map((stop, i) => (
            <Marker key={stop.id} coordinate={{ latitude: stop.lat, longitude: stop.lng }} title={`${i + 1}. ${stop.name}`}>
              <View style={styles.num}>
                <Txt style={styles.numText}>{i + 1}</Txt>
              </View>
            </Marker>
          ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: colors.border, marginBottom: 16, backgroundColor: colors.card },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { color: "#111111", fontFamily: fonts.bold, fontSize: 13, lineHeight: 16 },
});
