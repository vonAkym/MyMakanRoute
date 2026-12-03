// User Management: Registration (demo mode until Phase 2B, see api/userManagement.js).
// The web twin is RegistrationPage.jsx; both call register() from AuthContext.

import { useState } from "react";
import { Pressable, View } from "react-native";
import { colors, space } from "../styles/theme";
import { PASSWORD_MIN_LENGTH } from "../api/userManagement";
import { useAuth } from "../context/AuthContext";
import { Button, Card, Field, Note, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";

export default function RegistrationPage({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ displayName: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setMessage(null);
    try {
      await register(form);
      navigation.navigate("Tabs", { screen: "Profile" });
    } catch (e) {
      setErrors(e.details ?? {});
      setMessage(e.message);
    }
  };

  return (
    <Screen navigation={navigation}>
      <PageHeader eyebrow="User Management" title="Create an account" description="Save your food preferences so Discover can use them." />
      <Card>
        <Note icon="alert-triangle">
          Demo mode — real accounts arrive in Phase 2B. Your details stay on this phone only. Passwords are not checked
          and are never stored.
        </Note>
        <Field label="Display name" required value={form.displayName} onChangeText={set("displayName")} autoCapitalize="words" error={errors.displayName} />
        <Field label="Email" required value={form.email} onChangeText={set("email")} keyboardType="email-address" autoComplete="email" error={errors.email} />
        <Field
          label="Password"
          required
          value={form.password}
          onChangeText={set("password")}
          secureTextEntry
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={errors.password}
        />
        {message ? <Txt style={{ color: colors.destructive, marginBottom: space.sm }}>{message}</Txt> : null}
        <Button title="Create account" icon="user-plus" onPress={submit} />
        <View style={{ flexDirection: "row", marginTop: space.md, flexWrap: "wrap" }}>
          <Txt style={{ color: colors.muted }}>Already registered? </Txt>
          <Pressable accessibilityRole="link" onPress={() => navigation.navigate("Login")}>
            <Txt style={{ color: colors.primary, textDecorationLine: "underline" }}>Log in</Txt>
          </Pressable>
        </View>
      </Card>
    </Screen>
  );
}
