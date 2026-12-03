// One food place in a list: name, rating, label, facts, then Details / Add to trip.

import { Pressable, StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors } from "../styles/theme";
import { capitalise, formatDistance, formatHalal, formatRating } from "../lib/format";
import { Button, Txt } from "./ui";
import LabelBadge from "./LabelBadge";
import { useTripBasket } from "../context/TripBasketContext";

export default function PlaceCard({ place, onDetails, compact }) {
  const { hasPlace, addPlace, isFull } = useTripBasket();
  const added = hasPlace(place.id);
  const facts = [capitalise(place.cuisine), place.area, formatHalal(place.isHalal), formatDistance(place.distanceM) && `${formatDistance(place.distanceM)} away`]
    .filter(Boolean)
    .join(" · ");
  return (
    <View style={[styles.item, compact && styles.compact]}>
      <Pressable onPress={onDetails} accessibilityRole="button" accessibilityLabel={`Details for ${place.name}`}>
        <View style={styles.top}>
          <Txt weight="bold" style={styles.name}>
            {place.name}
          </Txt>
          <View style={{ alignItems: "flex-end", gap: 4 }}>
            <View style={styles.rating}>
              <Feather name="star" size={14} color={colors.primary} />
              <Txt style={{ fontSize: 14 }}>
                {" "}
                {formatRating(place.avgRating)}
                {place.reviewCount != null ? ` (${place.reviewCount})` : ""}
              </Txt>
            </View>
            <LabelBadge label={place.label} small />
          </View>
        </View>
        <Txt style={styles.facts}>{facts}</Txt>
      </Pressable>
      {!compact && (
        <View style={styles.actions}>
          <Button title="Details" variant="outline" small icon="info" onPress={onDetails} style={{ flex: 1 }} />
          <Button
            title={added ? "In trip" : "Add to trip"}
            small
            icon={added ? "check" : "plus"}
            disabled={added || isFull}
            onPress={() => addPlace(place)}
            style={{ flex: 1.3 }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  compact: { paddingVertical: 12 },
  top: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  name: { flex: 1, fontSize: 16, lineHeight: 22 },
  rating: { flexDirection: "row", alignItems: "center" },
  facts: { color: colors.muted, fontSize: 13, marginTop: 4 },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 },
});
