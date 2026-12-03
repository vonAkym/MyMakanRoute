// Filters for Food Place Searching (the web twin is FilterPanel.jsx):
// show (all / hidden gems / popular), halal only, open now, maximum price.

import { Pressable, View } from "react-native";
import { colors, space } from "../styles/theme";
import { Card, Chip, ChipRow, Label, SwitchRow, Txt } from "./ui";

const SHOW = [
  { id: "", label: "All" },
  { id: "hidden_gem", label: "Hidden gems" },
  { id: "popular", label: "Popular" },
];
const PRICES = [null, 1, 2, 3];

// filters: { halal, openNow, label, maxPrice }; onChange(patch); onReset()
export default function FilterPanel({ filters, onChange, onReset }) {
  return (
    <Card
      title="Filters"
      icon="sliders"
      right={
        <Pressable onPress={onReset} accessibilityRole="button" hitSlop={10}>
          <Txt weight="semibold" style={{ color: colors.primary, fontSize: 13 }}>
            Reset filters
          </Txt>
        </Pressable>
      }
    >
      <Label>Show</Label>
      <ChipRow>
        {SHOW.map((o) => (
          <Chip key={o.id || "all"} label={o.label} selected={o.id === (filters.label || "")} onPress={() => onChange({ label: o.id })} />
        ))}
      </ChipRow>
      <View style={{ marginTop: space.sm }}>
        <SwitchRow label="Halal only" value={!!filters.halal} onValueChange={(v) => onChange({ halal: v })} />
        <SwitchRow label="Open now" value={!!filters.openNow} onValueChange={(v) => onChange({ openNow: v })} />
      </View>
      <Label>Maximum price</Label>
      <ChipRow>
        {PRICES.map((p) => (
          <Chip key={String(p)} label={p ? "RM".repeat(p) : "Any price"} selected={(filters.maxPrice ?? null) === p} onPress={() => onChange({ maxPrice: p })} />
        ))}
      </ChipRow>
    </Card>
  );
}
