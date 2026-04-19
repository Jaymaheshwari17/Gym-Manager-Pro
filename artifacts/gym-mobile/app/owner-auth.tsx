import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";

const GREEN = "#22C55E";
const GREEN_DARK = "#16A34A";
const DARK = "#0D1117";
const CARD = "#161B22";
const INPUT_BG = "#1C2128";
const BORDER = "#30363D";
const TEXT = "#F0F6FF";
const MUTED = "#8B949E";

type AuthTab = "signin" | "register";

function DarkInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  error,
  showToggle,
  onToggle,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  autoCorrect?: boolean;
  error?: string;
  showToggle?: boolean;
  onToggle?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: MUTED }}>{label}</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: INPUT_BG,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: focused ? GREEN + "80" : error ? "#EF4444" : BORDER,
          paddingHorizontal: 14,
          shadowColor: focused ? GREEN : "transparent",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
        }}
      >
        <TextInput
          style={{ flex: 1, paddingVertical: 14, fontSize: 15, fontFamily: "Inter_400Regular", color: TEXT }}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={MUTED}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize ?? "none"}
          autoCorrect={autoCorrect ?? false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name={secureTextEntry ? "eye" : "eye-off"} size={18} color={MUTED} />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: "#EF4444" }}>{error}</Text> : null}
    </View>
  );
}

export default function OwnerAuthScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { registerOwner, authenticate } = useGymData();

  const [tab, setTab] = useState<AuthTab>("register");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regGym, setRegGym] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  // Sign in fields
  const [signId, setSignId] = useState("");
  const [signPass, setSignPass] = useState("");
  const [showSignPass, setShowSignPass] = useState(false);

  const topPad = Platform.OS === "web" ? 60 : insets.top + 8;

  const validateRegister = () => {
    const e: Record<string, string> = {};
    if (!regName.trim() || regName.trim().length < 2) e.name = "Name is required (min 2 chars)";
    if (!regGym.trim()) e.gym = "Gym name is required";
    if (!regEmail.trim() || !/\S+@\S+\.\S+/.test(regEmail)) e.email = "Valid email is required";
    if (!regPhone.trim() || regPhone.trim().length !== 10) e.phone = "10-digit phone required";
    if (!regPass.trim() || regPass.length < 6) e.pass = "Password min 6 characters";
    if (regPass !== regConfirm) e.confirm = "Passwords do not match";
    setRegErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validateRegister()) return;
    setLoading(true);
    setError("");
    try {
      const result = await registerOwner({
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        gymName: regGym.trim(),
        phone: regPhone.trim(),
        password: regPass.trim(),
      });
      if (!result.success) {
        setError(result.error ?? "Registration failed");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await login(`jwt_owner_1_${Date.now()}`, {
        id: 1,
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        phone: regPhone.trim(),
        role: "owner",
      });
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    setError("");
    if (!signId.trim() || !signPass.trim()) { setError("All fields are required"); return; }
    setLoading(true);
    try {
      const result = authenticate(signId, signPass);
      if (!result || result.user.role !== "owner") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError("Invalid owner credentials.");
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const token = `jwt_owner_${result.user.id}_${Date.now()}`;
      await login(token, result.user);
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#0D1117", "#0F1923", "#111827"]} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingTop: topPad, paddingHorizontal: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Nav */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}
              style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "#ffffff10", alignItems: "center", justifyContent: "center" }}>
              <Feather name="arrow-left" size={20} color={TEXT} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, borderWidth: 1, borderColor: GREEN + "50", backgroundColor: GREEN + "15" }}>
              <Feather name="shield" size={12} color={GREEN} />
              <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: GREEN }}>Owner</Text>
            </View>
          </View>

          {/* Title */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: TEXT, marginBottom: 4 }}>Register Gym</Text>
            <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: MUTED }}>Create your gym owner account</Text>
          </View>

          {/* Tab Switcher */}
          <View style={{ flexDirection: "row", backgroundColor: "#1C2128", borderRadius: 12, padding: 4, marginBottom: 24 }}>
            {(["signin", "register"] as AuthTab[]).map(t => (
              <TouchableOpacity
                key={t}
                onPress={() => { setTab(t); setError(""); }}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 11,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: tab === t ? CARD : "transparent",
                  borderWidth: tab === t ? 1 : 0,
                  borderColor: tab === t ? GREEN + "40" : "transparent",
                }}
              >
                <Text style={{
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                  color: tab === t ? (t === "register" ? GREEN : TEXT) : MUTED,
                }}>
                  {t === "signin" ? "Sign In" : "Register Owner"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error ? (
            <View style={{ backgroundColor: "#EF444418", borderRadius: 10, padding: 12, flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 16 }}>
              <Feather name="alert-circle" size={14} color="#EF4444" />
              <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: "#EF4444", flex: 1 }}>{error}</Text>
            </View>
          ) : null}

          {tab === "register" ? (
            <View style={{ gap: 14 }}>
              <DarkInput label="Full Name" value={regName} onChangeText={setRegName} placeholder="Rahul Sharma" autoCapitalize="words" error={regErrors.name} />
              <DarkInput label="Gym Name" value={regGym} onChangeText={setRegGym} placeholder="Iron Forge Gym" autoCapitalize="words" error={regErrors.gym} />
              <DarkInput label="Email Address" value={regEmail} onChangeText={setRegEmail} placeholder="rahul@example.com" keyboardType="email-address" error={regErrors.email} />
              <DarkInput label="Phone Number" value={regPhone} onChangeText={setRegPhone} placeholder="9876543210" keyboardType="phone-pad" error={regErrors.phone} />
              <DarkInput label="Password" value={regPass} onChangeText={setRegPass} placeholder="••••••••" secureTextEntry={!showRegPass} showToggle onToggle={() => setShowRegPass(!showRegPass)} error={regErrors.pass} />
              <DarkInput label="Confirm Password" value={regConfirm} onChangeText={setRegConfirm} placeholder="••••••••" secureTextEntry={!showRegConfirm} showToggle onToggle={() => setShowRegConfirm(!showRegConfirm)} error={regErrors.confirm} />

              <TouchableOpacity onPress={handleRegister} disabled={loading} activeOpacity={0.85} style={{ borderRadius: 14, overflow: "hidden", marginTop: 8, opacity: loading ? 0.7 : 1 }}>
                <LinearGradient colors={[GREEN, GREEN_DARK]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 17, alignItems: "center" }}>
                  <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>
                    {loading ? "Creating Account..." : "Create Account"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              <DarkInput label="Email or Phone" value={signId} onChangeText={setSignId} placeholder="Enter email or phone" keyboardType="email-address" />
              <DarkInput label="Password" value={signPass} onChangeText={setSignPass} placeholder="••••••••" secureTextEntry={!showSignPass} showToggle onToggle={() => setShowSignPass(!showSignPass)} />

              <TouchableOpacity onPress={handleSignIn} disabled={loading} activeOpacity={0.85} style={{ borderRadius: 14, overflow: "hidden", marginTop: 8, opacity: loading ? 0.7 : 1 }}>
                <LinearGradient colors={[GREEN, GREEN_DARK]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ paddingVertical: 17, alignItems: "center" }}>
                  <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={{ backgroundColor: "#22C55E10", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "#22C55E20", flexDirection: "row", gap: 8 }}>
                <Feather name="info" size={14} color={GREEN} />
                <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: MUTED, flex: 1 }}>
                  Demo: owner@gym.com / owner123
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
