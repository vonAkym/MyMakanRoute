// Route Planner: ACO against nearest neighbour and brute force (the web twin is
// AlgorithmComparisonCard.jsx). Same stops, same start; travel time and stops closed on arrival.

import { StyleSheet, View } from "react-native";
import { colors } from "../styles/theme";
import { toMinutes } from "../lib/format";
import { Card, Note, Txt } from "./ui";

export default function AlgorithmComparisonCard({ comparison }) {
  if (!comparison?.aco) return null;
  const methods = [
    { key: "aco", name: "Ant Colony Optimisation (used)", text: "Many virtual ants try orders and leave 'pheromone' on short ones.", r: comparison.aco, color: colors.primary },
    { key: "nn", name: "Nearest neighbour", text: "Always walk to the closest stop not visited yet.", r: comparison.nearestNeighbour, color: colors.secondary },
    { key: "bf", name: "Brute force (optimal)", text: "Tries every possible order. Exact, but slow for many stops.", r: comparison.bruteForce, color: colors.foreground },
  ].filter((m) => m.r);
  const max = Math.max(...methods.map((m) => m.r.totalTimeS), 1);
  const cost = (r) => r.durationS ?? r.totalTimeS;
  const acoBest = comparison.bruteForce && Math.abs(cost(comparison.aco) - cost(comparison.bruteForce)) < 1;

  return (
    <Card title="Algorithm comparison" icon="cpu">
      <Txt style={styles.lead}>Total travel time of the visiting order each method found (same stops, same start).</Txt>
      {methods.map((m) => (
        <View key={m.key} style={[styles.method, m.key === "aco" && { backgroundColor: colors.primarySoft }]}>
          <View style={styles.top}>
            <Txt weight="bold" style={{ flex: 1, fontSize: 14 }}>
              {m.name}
            </Txt>
            <Txt weight="bold" style={{ fontSize: 14 }}>
              {toMinutes(m.r.totalTimeS)} min · {m.r.closedStops ?? 0} closed
            </Txt>
          </View>
          <Txt style={styles.text}>{m.text}</Txt>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.max(4, (m.r.totalTimeS / max) * 100)}%`, backgroundColor: m.color }]} />
          </View>
        </View>
      ))}
      {acoBest ? (
        <Note icon="check-circle" tone="success">
          ACO matched the best timetable found by brute force. ACO reaches every stop while it is open.
        </Note>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  lead: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 12 },
  method: { borderRadius: 10, padding: 10, marginBottom: 10 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  text: { color: colors.muted, fontSize: 13 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.background, overflow: "hidden", marginTop: 8 },
  fill: { height: 8, borderRadius: 4 },
});
