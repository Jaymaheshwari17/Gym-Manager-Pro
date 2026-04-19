import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DARK = "#0D1117";
const CARD = "#161B22";
const BORDER = "#30363D";

const ROLES = [
  {
    key: "owner",
    label: "Owner",
    sub: "Full Control",
    icon: "shield",
    color: "#22C55E",
    bg: "#22C55E18",
    border: "#22C55E40",
    route: "/owner-auth",
  },
  {
    key: "trainer",
    label: "Trainer",
    sub: "Manage Plans",
    icon: "star",
    color: "#F59E0B",
    bg: "#F59E0B18",
    border: "#F59E0B40",
    route: "/trainer-login",
  },
  {
    key: "member",
    label: "Member",
    sub: "My Fitness Journey",
    icon: "users",
    color: "#3B82F6",
    bg: "#3B82F618",
    border: "#3B82F640",
    route: "/member-login",
  },
] as const;

export default function RoleSelectScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 60 : insets.top + 8;
  const botPad = Platform.OS === "web" ? 32 : insets.bottom + 16;

  return (
    <LinearGradient
      colors={["#0D1117", "#0F1923", "#111827"]}
      style={{ flex: 1 }}
    >
      <View style={{ flex: 1, paddingTop: topPad, paddingBottom: botPad, paddingHorizontal: 24 }}>

        {/* Logo + Brand */}
        <View style={{ alignItems: "center", marginBottom: 40 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              borderWidth: 2,
              borderColor: "#22C55E50",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              shadowColor: "#22C55E",
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.3,
              shadowRadius: 20,
            }}
          >
            <LinearGradient
              colors={["#22C55E20", "#22C55E08"]}
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="activity" size={36} color="#22C55E" />
            </LinearGradient>
          </View>

          <Text
            style={{
              fontSize: 34,
              fontFamily: "Inter_700Bold",
              color: "#F0F6FF",
              letterSpacing: 6,
              marginBottom: 6,
            }}
          >
            GYMPRO
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontFamily: "Inter_400Regular",
              color: "#8B949E",
              letterSpacing: 1,
              marginBottom: 10,
            }}
          >
            Premium Gym Management
          </Text>
          {/* Green underline accent */}
          <View style={{ width: 40, height: 2.5, borderRadius: 2, backgroundColor: "#22C55E" }} />
        </View>

        {/* Role Select Label */}
        <Text
          style={{
            fontSize: 15,
            fontFamily: "Inter_500Medium",
            color: "#8B949E",
            textAlign: "center",
            marginBottom: 20,
            letterSpacing: 0.5,
          }}
        >
          Select Your Role
        </Text>

        {/* Top 2 cards: Owner + Trainer */}
        <View style={{ flexDirection: "row", gap: 14, marginBottom: 14 }}>
          {ROLES.slice(0, 2).map((role) => (
            <TouchableOpacity
              key={role.key}
              onPress={() => router.push(role.route)}
              activeOpacity={0.8}
              style={{ flex: 1 }}
            >
              <View
                style={{
                  backgroundColor: CARD,
                  borderRadius: 16,
                  borderWidth: 1.5,
                  borderColor: role.border,
                  padding: 20,
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    backgroundColor: role.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: role.color,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.4,
                    shadowRadius: 12,
                  }}
                >
                  <Feather name={role.icon as any} size={24} color={role.color} />
                </View>
                <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#F0F6FF" }}>
                  {role.label}
                </Text>
                <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: "#8B949E", textAlign: "center" }}>
                  {role.sub}
                </Text>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: role.color,
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 4,
                    shadowColor: role.color,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                  }}
                >
                  <Feather name="arrow-right" size={18} color="#fff" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Member card - full width */}
        <TouchableOpacity
          onPress={() => router.push(ROLES[2].route)}
          activeOpacity={0.8}
        >
          <View
            style={{
              backgroundColor: CARD,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: ROLES[2].border,
              paddingHorizontal: 20,
              paddingVertical: 18,
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
            }}
          >
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: ROLES[2].bg,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: ROLES[2].color,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.4,
                shadowRadius: 10,
              }}
            >
              <Feather name="users" size={22} color={ROLES[2].color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontFamily: "Inter_700Bold", color: "#F0F6FF" }}>
                {ROLES[2].label}
              </Text>
              <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: "#8B949E" }}>
                {ROLES[2].sub}
              </Text>
            </View>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: ROLES[2].color,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: ROLES[2].color,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
              }}
            >
              <Feather name="arrow-right" size={18} color="#fff" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Footer note */}
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: "#4B5563",
            textAlign: "center",
            marginTop: 28,
            lineHeight: 18,
            paddingHorizontal: 12,
          }}
        >
          Members are added by the gym owner directly — no self-registration needed.
        </Text>
      </View>
    </LinearGradient>
  );
}
