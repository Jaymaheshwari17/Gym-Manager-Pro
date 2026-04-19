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

const ORANGE = "#F59E0B";
const ORANGE_DARK = "#D97706";
const INPUT_BG = "#1C2128";
const BORDER = "#30363D";
const TEXT = "#F0F6FF";
const MUTED = "#8B949E";

function DarkInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  showToggle,
  onToggle,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  showToggle?: boolean;
  onToggle?: () => void;
  error?: string;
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
          borderColor: focused ? ORANGE + "80" : error ? "#EF4444" : BORDER,
          paddingHorizontal: 14,
          shadowColor: focused ? ORANGE : "transparent",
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
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name={secureTextEntry ? "eye" : "eye-off"} size={18} color={MUTED} />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={{ fontSize: 12, color: "#EF4444" }}>{error}</Text> : null}
    </View>
  );
}

export default function TrainerLoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { authenticate } = useGymData();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 60 : insets.top + 8;

  const handleLogin = async () => {
    setError("");
    if (!identifier.trim() || !password.trim()) { setError("All fields are required"); return; }
    setLoading(true);
    try {
      const result = authenticate(identifier, password);
      if (!result || result.user.role !== "trainer") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError("Invalid trainer credentials. Please try again.");
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const token = `jwt_trainer_${result.user.id}_${Date.now()}`;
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
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 36 }}>
            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}
              style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "#ffffff10", alignItems: "center", justifyContent: "center" }}>
              <Feather name="arrow-left" size={20} color={TEXT} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, borderWidth: 1, borderColor: ORANGE + "50", backgroundColor: ORANGE + "15" }}>
              <Feather name="user" size={12} color={ORANGE} />
              <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: ORANGE }}>Trainer</Text>
            </View>
          </View>

          {/* Title */}
          <View style={{ marginBottom: 32 }}>
            <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: TEXT, marginBottom: 6 }}>Welcome Back</Text>
            <Text style={{ fontSize: 15, fontFamily: "Inter_400Regular", color: MUTED }}>Sign in as Trainer</Text>
          </View>

          {error ? (
            <View style={{ backgroundColor: "#EF444418", borderRadius: 10, padding: 12, flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 20 }}>
              <Feather name="alert-circle" size={14} color="#EF4444" />
              <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: "#EF4444", flex: 1 }}>{error}</Text>
            </View>
          ) : null}

          <View style={{ gap: 16 }}>
            <DarkInput
              label="Email or Phone"
              value={identifier}
              onChangeText={v => { setIdentifier(v); setError(""); }}
              placeholder="Enter email or phone"
              keyboardType="email-address"
            />
            <DarkInput
              label="Password"
              value={password}
              onChangeText={v => { setPassword(v); setError(""); }}
              placeholder="••••••••"
              secureTextEntry={!showPass}
              showToggle
              onToggle={() => setShowPass(!showPass)}
            />

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
              style={{ borderRadius: 14, overflow: "hidden", marginTop: 8, opacity: loading ? 0.7 : 1 }}
            >
              <LinearGradient
                colors={[ORANGE, ORANGE_DARK]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ paddingVertical: 17, alignItems: "center" }}
              >
                <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>
                  {loading ? "Signing in..." : "Sign In"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={{ backgroundColor: ORANGE + "10", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: ORANGE + "20", flexDirection: "row", gap: 8 }}>
              <Feather name="info" size={14} color={ORANGE} />
              <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: MUTED, flex: 1 }}>
                Demo: alex@gym.com / trainer123
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
