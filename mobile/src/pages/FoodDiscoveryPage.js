// Food Discovery: Food Place Searching (+ filters), Hidden Gem Highlighting and Food Place
// Visualisation (map). Also shows Food Place Suggestion ("Suggested for you").
// The web twin is FoodDiscoveryPage.jsx; both call the same api/ files.

import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { colors, space } from "../styles/theme";
import { LOCATION_PRESETS, RADIUS_DEFAULT, RADIUS_OPTIONS } from "../lib/constants";
import { formatDistance } from "../lib/format";
import { searchFoodPlaces } from "../api/foodDiscovery";
import { getFoodPlaceSuggestions, rememberSuggestionLocation } from "../api/foodStallsAnalytics";
import { getPreferences, hasPreferences } from "../api/userManagement";
import { Card, Chip, ChipRow, Label, Note, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";
import FilterPanel from "../components/FilterPanel";
import SuggestionsCard from "../components/SuggestionsCard";
import PlaceCard from "../components/PlaceCard";
import PlaceMap from "../components/PlaceMap";
import SampleDataBanner from "../components/SampleDataBanner";

const NO_FILTERS = { halal: false, openNow: false, label: "", maxPrice: null };

// Discover starts with the saved preferences (Profile and Preference Setup).
const filtersFrom = (prefs) => ({ ...NO_FILTERS, halal: prefs.halalOnly, maxPrice: prefs.maxBudget });

export default function FoodDiscoveryPage({ navigation }) {
  const focused = useIsFocused();
  const [prefs, setPrefs] = useState(getPreferences);
  const [spot, setSpot] = useState(LOCATION_PRESETS[0]);
  const [radius, setRadius] = useState(RADIUS_DEFAULT);
  const [filters, setFilters] = useState(() => filtersFrom(getPreferences()));
  const [result, setResult] = useState(null);
  const [suggested, setSuggested] = useState(null);
  const [error, setError] = useState(null);

  // Preferences may change on the Profile tab: read them again when this tab comes back.
  useEffect(() => {
    if (!focused) return;
    const next = getPreferences();
    if (JSON.stringify(next) !== JSON.stringify(prefs)) {
      setPrefs(next);
      setFilters(filtersFrom(next));
    }
  }, [focused]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true;
    setError(null);
    searchFoodPlaces({
      lat: spot.lat,
      lng: spot.lng,
      radius,
      halal: filters.halal,
      openNow: filters.openNow,
      maxPrice: filters.maxPrice,
      label: filters.label,
      cuisine: prefs.cuisines,
      dietary: prefs.dietary,
    })
      .then((data) => live && setResult(data))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [spot, radius, filters, prefs]);

  // Suggestions near the chosen spot; they also learn from saved trips, so refresh on focus.
  useEffect(() => {
    if (!focused) return;
    let live = true;
    rememberSuggestionLocation(spot);
    getFoodPlaceSuggestions({ location: spot })
      .then((data) => live && setSuggested(data))
      .catch(() => live && setSuggested(null));
    return () => {
      live = false;
    };
  }, [spot, prefs, focused]);

  const openPlace = useCallback(
    (place) => navigation.navigate("PlaceDetail", { id: place.id, distanceM: place.distanceM }),
    [navigation],
  );

  return (
    <Screen navigation={navigation}>
      <PageHeader
        eyebrow="Food Discovery"
        title="Discover food near you"
        description="Search food places around a famous spot. Hidden Gems (well rated but not yet well known) are shown first."
      />

      <Card title="Search near" icon="map-pin">
        <ChipRow>
          {LOCATION_PRESETS.map((p) => (
            <Chip key={p.id} label={p.name} selected={p.id === spot.id} onPress={() => setSpot(p)} />
          ))}
        </ChipRow>
        <View style={{ marginTop: space.md }}>
          <Label>Search radius</Label>
          <ChipRow>
            {RADIUS_OPTIONS.map((r) => (
              <Chip key={r} label={formatDistance(r)} selected={r === radius} onPress={() => setRadius(r)} />
            ))}
          </ChipRow>
        </View>
      </Card>

      <SuggestionsCard data={suggested} near={spot.name} onOpen={openPlace} />

      {hasPreferences(prefs) ? (
        <Note icon="heart">
          Using your preferences: {[prefs.halalOnly && "halal", prefs.maxBudget && "RM".repeat(prefs.maxBudget), ...prefs.cuisines, ...prefs.dietary].filter(Boolean).join(", ")}.
        </Note>
      ) : null}

      <FilterPanel
        filters={filters}
        onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
        onReset={() => setFilters(NO_FILTERS)}
      />

      {result ? <PlaceMap places={result.places} centre={spot} radiusM={radius} onPressPlace={openPlace} /> : null}

      <Card title={result ? `${result.count} places` : "Places"} icon="list">
        {error ? <Note icon="alert-circle">{error}</Note> : null}
        {!result && !error ? <ActivityIndicator color={colors.primary} /> : null}
        {result?.count === 0 ? (
          <Txt style={{ color: colors.muted }}>No places match. Try a bigger radius or reset the filters.</Txt>
        ) : null}
        {result?.places.map((p) => (
          <PlaceCard key={p.id} place={p} onDetails={() => openPlace(p)} />
        ))}
      </Card>

      <SampleDataBanner>
        Sample data: ratings are invented for testing. Hidden Gem = rating 4.3 or more with 100 reviews or fewer; Popular =
        more than 100 reviews.
      </SampleDataBanner>
    </Screen>
  );
}
