// Small shared building blocks styled like the web app (dark cards, orange accent, Poppins).
// Bigger pieces with a web twin have their own file (AppShell, BrandMark, LabelBadge ...).

import { Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, fonts, radius, space } from "../styles/theme";

export function Txt({ style, weight = "regular", ...props }) {
  return <Text style={[s.txt, { fontFamily: fonts[weight] }, style]} {...props} />;
}




export function PageHeader({ eyebrow, title, description }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Txt weight="semibold" style={s.eyebrow}>
        {eyebrow.toUpperCase()}
      </Txt>
      <Txt weight="bold" style={s.title}>
        {title.toUpperCase()}
      </Txt>
      {description ? <Txt style={s.lead}>{description}</Txt> : null}
    </View>
  );
}

export function Card({ title, icon, right, children, style }) {
  return (
    <View style={[s.card, style]}>
      {title ? (
        <View style={[s.row, { justifyContent: "space-between", marginBottom: space.md }]}>
          <View style={[s.row, { flexShrink: 1 }]}>
            {icon ? <Feather name={icon} size={18} color={colors.foreground} style={{ marginRight: 10 }} /> : null}
            <Txt weight="bold" style={s.cardTitle}>
              {title.toUpperCase()}
            </Txt>
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Button({ title, onPress, variant = "primary", icon, disabled, style, small }) {
  const v = BUTTON[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: v.bg, borderColor: v.border, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={small ? 14 : 16} color={v.fg} style={{ marginRight: 8 }} /> : null}
      <Txt weight="bold" style={[s.btnText, small && { fontSize: 12 }, { color: v.fg }]}>
        {title.toUpperCase()}
      </Txt>
    </Pressable>
  );
}
const BUTTON = {
  primary: { bg: colors.primary, border: colors.primary, fg: colors.onPrimary },
  outline: { bg: "transparent", border: colors.inputBorder, fg: colors.foreground },
  danger: { bg: "transparent", border: colors.destructive, fg: colors.destructive },
};

export function Chip({ label, selected, onPress, icon }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[s.chip, selected && s.chipOn]}
    >
      {selected ? <Feather name={icon || "check"} size={13} color={colors.primary} style={{ marginRight: 6 }} /> : null}
      <Txt weight="medium" style={[s.chipText, selected && { color: colors.foreground }]}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function ChipRow({ children }) {
  return <View style={s.chipRow}>{children}</View>;
}


export function SwitchRow({ label, value, onValueChange }) {
  return (
    <View style={[s.row, { justifyContent: "space-between", paddingVertical: 6 }]}>
      <Txt style={{ fontSize: 15 }}>{label}</Txt>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.primary, false: colors.raised }}
        thumbColor={colors.foreground}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function Field({ label, required, hint, error, ...input }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Txt weight="semibold" style={s.fieldLabel}>
        {label}
        {required ? <Txt style={{ color: colors.destructive }}> *</Txt> : null}
      </Txt>
      <TextInput
        placeholderTextColor={colors.subtle}
        style={[s.input, error && { borderColor: colors.destructive }]}
        accessibilityLabel={label}
        autoCapitalize="none"
        {...input}
      />
      {hint ? <Txt style={s.hint}>{hint}</Txt> : null}
      {error ? <Txt style={[s.hint, { color: colors.destructive }]}>{error}</Txt> : null}
    </View>
  );
}

export function Label({ children }) {
  return (
    <Txt weight="semibold" style={s.fieldLabel}>
      {children}
    </Txt>
  );
}

export function Note({ icon = "info", children, tone = "plain" }) {
  return (
    <View style={[s.note, tone === "success" && { backgroundColor: colors.successSoft, borderColor: colors.success }]}>
      <Feather name={icon} size={16} color={tone === "success" ? colors.success : colors.foreground} style={{ marginTop: 2 }} />
      <Txt style={[s.noteText, tone === "success" && { color: colors.success }]}>{children}</Txt>
    </View>
  );
}


export function Stat({ icon, label, value, sub, accent }) {
  return (
    <View style={[s.card, s.stat]}>
      <View style={s.statIcon}>
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <Txt weight="semibold" style={{ color: colors.muted, fontSize: 13, marginTop: 10 }}>
        {label}
      </Txt>
      <Txt weight="bold" style={{ fontSize: 28, color: accent || colors.foreground }}>
        {value}
      </Txt>
      {sub ? <Txt style={s.hint}>{sub}</Txt> : null}
    </View>
  );
}

// A labelled horizontal bar (charts without a chart library).
export function BarRow({ label, value, max, color = colors.primary, right }) {
  const pct = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={[s.row, { justifyContent: "space-between", marginBottom: 4 }]}>
        <Txt style={{ fontSize: 13, color: colors.muted, flexShrink: 1 }} numberOfLines={1}>
          {label}
        </Txt>
        <Txt weight="semibold" style={{ fontSize: 13 }}>
          {right ?? value}
        </Txt>
      </View>
      <View style={s.barTrack}>
        <View style={[s.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export const s = StyleSheet.create({
  txt: { color: colors.foreground, fontSize: 15, lineHeight: 22 },
  row: { flexDirection: "row", alignItems: "center" },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, paddingBottom: 40 },
  header: {
    height: 64,
    paddingHorizontal: space.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerBtn: { gap: 6, maxWidth: 160, paddingVertical: 10, paddingLeft: 10 },
  headerBtnText: { fontSize: 12, letterSpacing: 2 },
  mark: { borderWidth: 2, borderColor: colors.foreground, alignItems: "center", justifyContent: "center", marginRight: 10 },
  wordmark: { fontSize: 14, letterSpacing: 3 },
  eyebrow: { fontSize: 12, letterSpacing: 2.4, color: colors.muted },
  title: { fontSize: 28, lineHeight: 34, letterSpacing: 2.5, marginTop: 6 },
  lead: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 8 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: space.md,
  },
  cardTitle: { fontSize: 15, letterSpacing: 2.4 },
  btn: {
    minHeight: 46,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  btnSmall: { minHeight: 38, paddingHorizontal: 14 },
  btnText: { fontSize: 13, letterSpacing: 1.6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    minHeight: 36,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { fontSize: 13, color: colors.muted },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  badgeText: { fontSize: 12 },
  fieldLabel: { fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.input,
    paddingHorizontal: 14,
    minHeight: 46,
    color: colors.foreground,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  hint: { color: colors.subtle, fontSize: 12, marginTop: 4 },
  note: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: colors.raised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: space.md,
  },
  noteText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.muted },
  stat: { flex: 1, padding: 16, marginBottom: 0 },
  statIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.raised, overflow: "hidden" },
  barFill: { height: 8, borderRadius: 4 },
});
