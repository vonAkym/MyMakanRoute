import { View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors } from "../styles/theme";
import { Button, s, Txt } from "./ui";

export default function EmptyState({ icon, title, text, actionTitle, onAction }) {
  return (
    <View style={[s.card, { alignItems: "center", borderStyle: "dashed", paddingVertical: 32 }]}>
      <Feather name={icon} size={30} color={colors.primary} />
      <Txt weight="bold" style={[s.cardTitle, { marginTop: 12, textAlign: "center" }]}>
        {title.toUpperCase()}
      </Txt>
      <Txt style={[s.lead, { textAlign: "center", marginTop: 6 }]}>{text}</Txt>
      {actionTitle ? <Button title={actionTitle} icon="search" onPress={onAction} style={{ marginTop: 18 }} /> : null}
    </View>
  );
}
