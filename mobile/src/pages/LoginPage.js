// User Management: Login (demo mode until Phase 2B, see api/userManagement.js).
// The web twin is LoginPage.jsx; both call login() from AuthContext.

import { useState } from "react";
import { Pressable, View } from "react-native";
import { colors, space } from "../styles/theme";
import { useAuth } from "../context/AuthContext";
import { Button, Card, Field, Note, PageHeader, Txt } from "../components/ui";
import { Screen } from "../components/AppShell";

export default function LoginPage({ navigation }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setMessage(null);
    try {
      await login(form);
      navigation.navigate("Tabs", { screen: "Profile" });
    } catch (e) {
      setErrors(e.details ?? {});
      setMessage(e.message);
    }
  };

  return (
    <Screen navigation={navigation}>
      <PageHeader eyebrow="User Management" title="Log in" />
      <Card>
        <Note icon="alert-triangle">
          Demo mode — real accounts arrive in Phase 2B. Your details stay on this phone only. Passwords are not checked
          and are never stored.
        </Note>
        <Field label="Email" required value={form.email} onChangeText={set("email")} keyboardType="email-address" autoComplete="email" error={errors.email} />
        <Field label="Password" required value={form.password} onChangeText={set("password")} secureTextEntry error={errors.password} />
        {message ? <Txt style={{ color: colors.destructive, marginBottom: space.sm }}>{message}</Txt> : null}
        <Button title="Log in" icon="log-in" onPress={submit} />
        <View style={{ flexDirection: "row", marginTop: space.md, flexWrap: "wrap" }}>
          <Txt style={{ color: colors.muted }}>New here? </Txt>
          <Pressable accessibilityRole="link" onPress={() => navigation.navigate("Register")}>
            <Txt style={{ color: colors.primary, textDecorationLine: "underline" }}>Create an account</Txt>
          </Pressable>
        </View>
      </Card>
    </Screen>
  );
}
