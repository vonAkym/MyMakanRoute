// Food Places Analysis: DBSCAN food clusters (the web twin is FoodClustersCard.jsx).

import { View } from "react-native";
import { colors } from "../styles/theme";
import { LABEL_HIDDEN_GEM } from "../lib/constants";
import { Card, Txt } from "./ui";
import LabelBadge from "./LabelBadge";

// clusters: { clusters, noisePlaces, settings: { epsM, minPoints } }
export default function FoodClustersCard({ clusters, show = 5 }) {
  const list = clusters?.clusters ?? [];
  if (list.length === 0) return null;
  return (
    <Card title="Food clusters" icon="target">
      <Txt style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>
        DBSCAN grouped places that stand within {clusters.settings?.epsM ?? 60} m of each other, at least{" "}
        {clusters.settings?.minPoints ?? 6} per group: {list.length} clusters, {clusters.noisePlaces ?? 0} places stand
        alone.
      </Txt>
      {list.slice(0, show).map((c) => (
        <View key={c.id} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <Txt weight="bold" style={{ flex: 1 }}>
              {c.area} · {c.places} places
            </Txt>
            {c.isHiddenGemArea ? <LabelBadge label={LABEL_HIDDEN_GEM} small /> : null}
          </View>
          <Txt style={{ color: colors.muted, fontSize: 13 }}>
            {c.averageRating != null ? `${c.averageRating.toFixed(1)} average from ${c.ratedPlaces} rated` : "No ratings"}
            {c.medianReviews != null ? ` · median ${c.medianReviews} reviews` : ""}
          </Txt>
          {c.topPlaces?.length ? (
            <Txt style={{ color: colors.muted, fontSize: 13 }} numberOfLines={2}>
              Best rated: {c.topPlaces.join(", ")}
            </Txt>
          ) : null}
        </View>
      ))}
    </Card>
  );
}
