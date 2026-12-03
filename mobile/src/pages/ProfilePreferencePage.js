// User Management: Profile and Preference Setup. The preferences are Discover's starting
// filters and feed Food Place Suggestion (strict needs: halal, budget, diet; liked cuisines).
// The web twin is ProfilePreferencePage.jsx; both use getPreferences() and savePreferences().

import { useEffect, useState } from "react";
import { View } from "react-native";
import { colors, space } from "../styles/theme";
import { CUISINES, DIETARY_TAGS } from "../lib/constants";
import { capitalise, PRICE_LABELS } from "../lib/format";
import { getPreferences, savePreferences } from "../api/userManagement";
import { useAuth } from "../context/AuthContext";
import { Button, Card, Chip, ChipRow, Field, Label, Note, PageHeader, SwitchRow, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";

const BUDGETS = [null, 1, 2, 3, 4];
const toggle = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function ProfilePreferencePage({ navigation }) {
  const { user, logout, saveProfile } = useAuth();
  const [draft, setDraft] = useState(getPreferences);
  const [name, setName] = useState(user?.displayName ?? "");
  const [nameError, setNameError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => setName(user?.displayName ?? ""), [user]);
  const change = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setSaved(false);
  };

  const save = async () => {
    setNameError(null);
    try {
      if (user && name.trim() !== user.displayName) await saveProfile({ displayName: name });
      setDraft(await savePreferences(draft));
      setSaved(true);
    } catch (e) {
      setNameError(e.details?.displayName ?? e.message);
    }
  };

  return (
    <Screen navigation={navigation}>
      <PageHeader
        eyebrow="User Management"
        title="Profile and preferences"
        description="Tell MyMakanRoute what you like to eat. Discover starts with these filters."
      />

      <Card title="Account" icon="user">
        <Note icon="alert-triangle">
          Demo mode — real accounts arrive in Phase 2B. Your details stay on this phone only. Passwords are not checked
          and are never stored.
        </Note>
        {user ? (
          <>
            <Txt>Logged in as</Txt>
            <Txt weight="bold" style={{ marginBottom: space.md }}>
              {user.email}
            </Txt>
            <Button title="Log out" variant="danger" icon="log-out" onPress={logout} style={{ alignSelf: "flex-start" }} />
          </>
        ) : (
          <>
            <Txt style={{ color: colors.muted, marginBottom: space.md }}>
              You are not logged in. Preferences still work and are kept on this phone.
            </Txt>
            <Button title="Log in" variant="outline" icon="log-in" onPress={() => navigation.navigate("Login")} />
            <Button title="Create account" icon="user-plus" onPress={() => navigation.navigate("Register")} style={{ marginTop: 10 }} />
          </>
        )}
      </Card>

      <Card title="Food preferences" icon="heart">
        {user ? (
          <Field
            label="Display name"
            required
            value={name}
            onChangeText={(t) => {
              setName(t);
              setSaved(false);
            }}
            autoCapitalize="words"
            error={nameError}
          />
        ) : null}
        <SwitchRow label="Halal only" value={draft.halalOnly} onValueChange={(v) => change({ halalOnly: v })} />
        <View style={{ marginTop: space.sm }}>
          <Label>Maximum budget</Label>
          <ChipRow>
            {BUDGETS.map((b) => (
              <Chip
                key={String(b)}
                label={b ? `${"RM".repeat(b)} · ${PRICE_LABELS[b]}` : "Any price"}
                selected={draft.maxBudget === b}
                onPress={() => change({ maxBudget: b })}
              />
            ))}
          </ChipRow>
        </View>
        <View style={{ marginTop: space.md }}>
          <Label>Favourite cuisines</Label>
          <ChipRow>
            {CUISINES.map((c) => (
              <Chip key={c} label={capitalise(c)} selected={draft.cuisines.includes(c)} onPress={() => change({ cuisines: toggle(draft.cuisines, c) })} />
            ))}
          </ChipRow>
          <Txt style={{ color: colors.subtle, fontSize: 12, marginTop: 6 }}>Discover shows places matching any of the chosen cuisines.</Txt>
        </View>
        <View style={{ marginTop: space.md, marginBottom: space.lg }}>
          <Label>Dietary needs</Label>
          <ChipRow>
            {DIETARY_TAGS.map((d) => (
              <Chip key={d} label={capitalise(d)} selected={draft.dietary.includes(d)} onPress={() => change({ dietary: toggle(draft.dietary, d) })} />
            ))}
          </ChipRow>
        </View>
        <Button title={saved ? "Preferences saved" : "Save preferences"} icon={saved ? "check" : "save"} onPress={save} />
        {saved ? (
          <Button title="Discover with these" variant="outline" small icon="search" onPress={() => navigation.navigate("Discover")} style={{ marginTop: 10 }} />
        ) : null}
      </Card>
    </Screen>
  );
}
