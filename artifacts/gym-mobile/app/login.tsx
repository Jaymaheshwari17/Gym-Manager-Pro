import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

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
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24, gap: 32, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24 }}>
          {/* Header */}
          <View style={{ alignItems: "center", gap: 16 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
                elevation: 8,
              }}
            >
              <Feather name="activity" size={36} color="#fff" />
            </View>
            <View style={{ alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: colors.foreground }}>
                GymPro
              </Text>
              <Text style={{ fontSize: 15, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center" }}>
                Sign in to your account
              </Text>
            </View>
          </View>

          {/* Form */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: colors.radius + 4,
              padding: 20,
              gap: 16,
              borderWidth: 1,
              borderColor: colors.border,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 12,
              elevation: 2,
            }}
          >
            <Input
              label="Email or Phone"
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="Enter email or phone number"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
                Password
              </Text>
              <View style={{ position: "relative" }}>
                <Input
                  value={password}
                  onChangeText={setPassword}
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
              <View
                style={{
                  backgroundColor: "#FEE2E2",
                  borderRadius: 8,
                  padding: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.destructive, flex: 1 }}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              fullWidth
              size="lg"
            />
          </View>

          {/* Demo credentials */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, textAlign: "center", letterSpacing: 0.5, textTransform: "uppercase" }}>
              Demo Credentials
            </Text>
            <View style={{ gap: 6 }}>
              {[
                { role: "Owner", cred: "owner@gym.com / owner123", color: "#7C3AED" },
                { role: "Trainer", cred: "alex@gym.com / trainer123", color: "#2563EB" },
                { role: "Member", cred: "jordan@email.com / member123", color: "#059669" },
              ].map((item) => (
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
                    backgroundColor: item.color + "10",
                    borderRadius: 8,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderWidth: 1,
                    borderColor: item.color + "20",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: item.color }}>{item.role}</Text>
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
