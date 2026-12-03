// Food Stalls Analytics: Food Places Visualisation (figures and charts), Food Places Analysis
// (findings + DBSCAN food clusters) and Food Place Suggestion (learned from saved trips).
// The web twin is FoodStallsAnalyticsPage.jsx; both call getAnalyticsOverview().

import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { colors, space } from "../styles/theme";
import { LABEL_HIDDEN_GEM, LABEL_POPULAR } from "../lib/constants";
import { capitalise } from "../lib/format";
import { getAnalyticsOverview, getSuggestionLocation } from "../api/foodStallsAnalytics";
import { BarRow, Card, Note, PageHeader, Stat, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";
import FoodClustersCard from "../components/FoodClustersCard";
import SuggestionsCard from "../components/SuggestionsCard";
import SampleDataBanner from "../components/SampleDataBanner";

const TOP = 8;

export default function FoodStallsAnalyticsPage({ navigation }) {
  const focused = useIsFocused();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // Suggestions learn from preferences and saved trips, so load again each time the tab opens.
  useEffect(() => {
    if (!focused) return;
    let live = true;
    getAnalyticsOverview()
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [focused]);

  const t = data?.totals;

  return (
    <Screen navigation={navigation}>
      <PageHeader
        eyebrow="Food Stalls Analytics"
        title="Food stalls analytics"
        description="How rated food places in Penang compare by area, cuisine and label. Only places with a rating are counted."
      />
      <SampleDataBanner>Sample data: demo version with 55 sample places. Ratings are invented for testing.</SampleDataBanner>
      {error ? <Note icon="alert-circle">{error}</Note> : null}
      {!data && !error ? <ActivityIndicator color={colors.primary} /> : null}

      {t ? (
        <>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
            <Stat icon="home" label="Rated places" value={t.ratedPlaces} />
            <Stat icon="award" label="Hidden gems" value={t.hiddenGems} sub="Rating ≥ 4.3, ≤ 100 reviews" accent={colors.primary} />
          </View>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: space.md }}>
            <Stat icon="star" label="Average rating" value={t.averageRating.toFixed(1)} sub="out of 5" />
            <Stat icon="percent" label="Halal share" value={`${Math.round(t.halalShare * 100)}%`} sub={`${t.halalPlaces} of ${t.ratedPlaces} places`} />
          </View>

          <Card title="Findings" icon="zap">
            {data.findings.map((f, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
                <Txt style={{ color: colors.primary }}>•</Txt>
                <Txt style={{ flex: 1, fontSize: 14, lineHeight: 21 }}>{f}</Txt>
              </View>
            ))}
          </Card>

          <FoodClustersCard clusters={data.clusters} />

          <Card title="Average rating by area" icon="map">
            {data.byArea.slice(0, TOP).map((a) => (
              <BarRow key={a.name} label={`${a.name} (${a.places})`} value={a.averageRating} max={5} right={a.averageRating.toFixed(1)} />
            ))}
          </Card>

          <Card title="Average rating by cuisine" icon="coffee">
            {data.byCuisine.slice(0, TOP).map((c) => (
              <BarRow key={c.name} label={`${capitalise(c.name)} (${c.places})`} value={c.averageRating} max={5} right={c.averageRating.toFixed(1)} color={colors.secondary} />
            ))}
          </Card>

          <Card title="Places by label" icon="tag">
            {data.labels.map((l) => (
              <BarRow
                key={l.label}
                label={l.label}
                value={l.count}
                max={t.ratedPlaces}
                color={l.label === LABEL_HIDDEN_GEM ? colors.primary : l.label === LABEL_POPULAR ? colors.secondary : colors.chartNone}
              />
            ))}
          </Card>

          <SuggestionsCard
            title="Suggested hidden gems"
            data={{ basedOn: data.suggestionsBasedOn, suggestions: data.suggestions }}
            near={getSuggestionLocation().name}
            onOpen={(p) => navigation.navigate("PlaceDetail", { id: p.id, distanceM: p.distanceM })}
          />
        </>
      ) : null}
    </Screen>
  );
}
