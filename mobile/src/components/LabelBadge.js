import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../styles/theme";
import { LABEL_HIDDEN_GEM, LABEL_POPULAR } from "../lib/constants";
import { s, Txt } from "./ui";

// Hidden Gem Highlighting: icon + text, never colour alone (same rule as the web).
export default function LabelBadge({ label, small }) {
  if (label !== LABEL_HIDDEN_GEM && label !== LABEL_POPULAR) return null;
  const gem = label === LABEL_HIDDEN_GEM;
  return (
    <View style={[s.badge, { backgroundColor: gem ? colors.primary : "transparent", borderColor: gem ? colors.primary : colors.secondary }]}>
      <MaterialCommunityIcons
        name={gem ? "diamond-stone" : "fire"}
        size={small ? 12 : 14}
        color={gem ? colors.onPrimary : colors.secondary}
      />
      <Txt weight="semibold" style={[s.badgeText, { color: gem ? colors.onPrimary : colors.secondary }, small && { fontSize: 11 }]}>
        {label}
      </Txt>
    </View>
  );
}
