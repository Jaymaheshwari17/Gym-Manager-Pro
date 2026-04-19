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
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const DEMO_CREDS = [
  { role: "Owner", cred: "owner@gym.com / owner123", color: "#7C3AED" },
  { role: "Trainer", cred: "alex@gym.com / trainer123", color: "#2563EB" },
  { role: "Member", cred: "jordan@email.com / member123", color: "#059669" },
];

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { authenticate } = useGymData();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    if (!identifier.trim()) { setError("Email or phone is required"); return; }
    if (!password.trim()) { setError("Password is required"); return; }

    setLoading(true);
    try {
      const result = authenticate(identifier, password);
      if (!result) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError("Invalid credentials. Please try again.");
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const token = `jwt_${result.user.role}_${result.user.id}_${Date.now()}`;
      await login(token, result.user);
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: topPad }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24, gap: 28, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24 }}>

          {/* Header */}
          <View style={{ alignItems: "center", gap: 16 }}>
            <LinearGradient
              colors={["#2563EB", "#1D4ED8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 76,
                height: 76,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#2563EB",
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.4,
                shadowRadius: 20,
                elevation: 10,
              }}
            >
              <Feather name="activity" size={36} color="#fff" />
            </LinearGradient>
            <View style={{ alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: 30, fontFamily: "Inter_700Bold", color: colors.foreground }}>GymPro</Text>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                Sign in to your account
              </Text>
            </View>
          </View>

          {/* Form Card */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              padding: 22,
              gap: 16,
              borderWidth: 1,
              borderColor: colors.border,
              shadowColor: "#2563EB",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.08,
              shadowRadius: 20,
              elevation: 4,
            }}
          >
            <Input
              label="Email or Phone"
              value={identifier}
              onChangeText={v => { setIdentifier(v); setError(""); }}
              placeholder="Enter email or phone number"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Password</Text>
              <View style={{ position: "relative" }}>
                <Input
                  value={password}
                  onChangeText={v => { setPassword(v); setError(""); }}
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 14, top: 12 }}
                  activeOpacity={0.7}
                >
                  <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </View>

            {error ? (
              <View style={{ backgroundColor: "#FEE2E2", borderRadius: 10, padding: 10, flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.destructive, flex: 1 }}>{error}</Text>
              </View>
            ) : null}

            {/* Gradient Sign In Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
              style={{ borderRadius: 12, overflow: "hidden", opacity: loading ? 0.7 : 1 }}
            >
              <LinearGradient
                colors={["#2563EB", "#1D4ED8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ paddingVertical: 16, alignItems: "center", justifyContent: "center" }}
              >
                <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>
                  {loading ? "Signing in..." : "Sign In"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Register link */}
          <TouchableOpacity
            onPress={() => router.push("/register")}
            activeOpacity={0.7}
            style={{
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: "#7C3AED40",
              backgroundColor: "#7C3AED08",
              paddingVertical: 14,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Feather name="home" size={16} color="#7C3AED" />
            <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#7C3AED" }}>
              Register New Gym
            </Text>
          </TouchableOpacity>

          {/* Demo Credentials */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, textAlign: "center", letterSpacing: 1.2, textTransform: "uppercase" }}>
              Demo Credentials
            </Text>
            <View style={{ gap: 6 }}>
              {DEMO_CREDS.map((item) => (
                <TouchableOpacity
                  key={item.role}
                  onPress={() => {
                    const [id, pass] = item.cred.split(" / ");
                    setIdentifier(id);
                    setPassword(pass);
                    setError("");
                  }}
                  activeOpacity={0.7}
                  style={{
                    backgroundColor: item.color + "12",
                    borderRadius: 10,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderWidth: 1,
                    borderColor: item.color + "25",
                  }}
                >
                  <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: item.color }}>{item.role}</Text>
                  <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{item.cred}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
