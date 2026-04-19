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

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { registerOwner } = useGymData();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gymName, setGymName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (!email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Invalid email address";
    if (!gymName.trim() || gymName.trim().length < 2) e.gymName = "Gym name is required";
    if (!phone.trim()) e.phone = "Phone is required";
    else if (phone.trim().length !== 10) e.phone = "Phone must be 10 digits";
    if (!password.trim() || password.trim().length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await registerOwner({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        gymName: gymName.trim(),
        phone: phone.trim(),
        password: password.trim(),
      });
      if (!result.success) {
        setErrors({ general: result.error ?? "Registration failed" });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const token = `jwt_owner_1_${Date.now()}`;
      await login(token, {
        id: 1,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role: "owner",
      });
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
        <View style={{ flex: 1, paddingHorizontal: 24, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24, gap: 24 }}>

          {/* Back + Header */}
          <View style={{ paddingTop: 16, gap: 24 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.7}
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Feather name="arrow-left" size={20} color={colors.primary} />
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.primary }}>Back to Login</Text>
            </TouchableOpacity>

            <View style={{ alignItems: "center", gap: 12 }}>
              <LinearGradient
                colors={["#7C3AED", "#4F46E5", "#2563EB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: "#7C3AED",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.4,
                  shadowRadius: 16,
                  elevation: 10,
                }}
              >
                <Feather name="home" size={32} color="#fff" />
              </LinearGradient>
              <View style={{ alignItems: "center", gap: 4 }}>
                <Text style={{ fontSize: 26, fontFamily: "Inter_700Bold", color: colors.foreground }}>Create Gym Account</Text>
                <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center" }}>
                  Register as gym owner and get started
                </Text>
              </View>
            </View>
          </View>

          {/* Registration Card */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              padding: 24,
              gap: 16,
              borderWidth: 1,
              borderColor: colors.border,
              shadowColor: "#7C3AED",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 20,
              elevation: 4,
            }}
          >
            {/* Card header accent */}
            <LinearGradient
              colors={["#7C3AED20", "#2563EB10", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 80,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
              }}
            />

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <View style={{ width: 4, height: 20, borderRadius: 2, backgroundColor: colors.primary }} />
              <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>Owner Details</Text>
            </View>

            {errors.general ? (
              <View style={{ backgroundColor: "#FEE2E2", borderRadius: 10, padding: 12, flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.destructive, flex: 1 }}>{errors.general}</Text>
              </View>
            ) : null}

            <Input
              label="Full Name *"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Jay Maheshwari"
              error={errors.name}
              autoCapitalize="words"
            />
            <Input
              label="Email Address *"
              value={email}
              onChangeText={setEmail}
              placeholder="owner@mygym.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
            />
            <Input
              label="Gym Name *"
              value={gymName}
              onChangeText={setGymName}
              placeholder="e.g. PowerFit Studio"
              error={errors.gymName}
              autoCapitalize="words"
            />
            <Input
              label="Phone Number *"
              value={phone}
              onChangeText={setPhone}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              error={errors.phone}
            />

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Password *</Text>
              <View style={{ position: "relative" }}>
                <Input
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min 6 characters"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  error={errors.password}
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
          </View>

          {/* Register Button */}
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
            style={{ borderRadius: 14, overflow: "hidden", opacity: loading ? 0.7 : 1 }}
          >
            <LinearGradient
              colors={["#7C3AED", "#4F46E5", "#2563EB"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: 18,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 8,
              }}
            >
              <Feather name={loading ? "loader" : "check-circle"} size={18} color="#fff" />
              <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>
                {loading ? "Creating Account..." : "Create Gym Account"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={{ textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
            Already have an account?{" "}
            <Text
              style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}
              onPress={() => router.back()}
            >
              Sign In
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
