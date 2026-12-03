// Food Place Suggestion: "Suggested for you" (the web twin is SuggestionsCard.jsx).

import { colors } from "../styles/theme";
import { Card, Txt } from "./ui";
import PlaceCard from "./PlaceCard";

// data: { basedOn: "preferences" | "findings", suggestions } from getFoodPlaceSuggestions()
export default function SuggestionsCard({ data, near, onOpen, title = "Suggested for you" }) {
  if (!data?.suggestions?.length) return null;
  return (
    <Card title={title} icon="star">
      <Txt style={{ color: colors.muted, fontSize: 13, marginBottom: 4 }}>
        {data.basedOn === "preferences"
          ? "Learned from your preferences and the places in your saved trips."
          : `Best rated hidden gems within 3 km of ${near || "you"}. Set your preferences or save a trip to get suggestions that fit you.`}
      </Txt>
      {data.suggestions.slice(0, 5).map((p) => (
        <PlaceCard key={p.id} place={p} compact onDetails={() => onOpen(p)} />
      ))}
    </Card>
  );
}
