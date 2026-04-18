import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Alert, Platform, ScrollView, Text, TouchableOpacity, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const ROLE_COLORS: Record<string, string> = {
  owner: "#7C3AED",
  trainer: "#2563EB",
  member: "#059669",
};

const ROLE_LABELS: Record<string, string> = {
  owner: "Gym Owner",
  trainer: "Trainer",
  member: "Member",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { members, trainers } = useGymData();

  const roleColor = ROLE_COLORS[user?.role ?? "member"];

  const details = React.useMemo(() => {
    if (user?.role === "member") {
      const m = members.find(mem => mem.id === user.memberId);
      if (!m) return [];
      return [
        { label: "Joining Date", value: new Date(m.joiningDate).toLocaleDateString(), icon: "calendar" as const },
        { label: "Status", value: m.status === "active" ? "Active" : "Inactive", icon: "activity" as const },
      ];
    }
    if (user?.role === "trainer") {
      const t = trainers.find(tr => tr.id === user.trainerId);
      if (!t) return [];
      return [
        { label: "Specialization", value: t.specialization, icon: "award" as const },
        { label: "Members", value: `${members.filter(m => m.trainerId === t.id).length} assigned`, icon: "users" as const },
      ];
    }
    return [
      { label: "Total Members", value: `${members.length}`, icon: "users" as const },
      { label: "Total Trainers", value: `${trainers.length}`, icon: "award" as const },
    ];
  }, [user, members, trainers]);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          router.replace("/login");
        }
      }
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 20 }}>Profile</Text>

      {/* Avatar & Info */}
      <Card elevated style={{ alignItems: "center", gap: 12, paddingVertical: 24, marginBottom: 16 }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: roleColor,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: roleColor,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: "#fff" }}>
            {user?.name?.charAt(0) ?? "?"}
          </Text>
        </View>
        <View style={{ alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground }}>{user?.name}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: roleColor + "15", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100 }}>
            <Feather name="shield" size={12} color={roleColor} />
            <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: roleColor }}>
              {ROLE_LABELS[user?.role ?? "member"]}
            </Text>
          </View>
        </View>
        <View style={{ width: "100%", gap: 8 }}>
          {user?.email && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Feather name="mail" size={14} color={colors.mutedForeground} />
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}>{user.email}</Text>
            </View>
          )}
          {user?.phone && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Feather name="phone" size={14} color={colors.mutedForeground} />
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}>{user.phone}</Text>
            </View>
          )}
        </View>
      </Card>

      {/* Role-specific details */}
      {details.length > 0 && (
        <Card style={{ marginBottom: 16, gap: 12 }}>
          <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground }}>Details</Text>
          {details.map((d, i) => (
            <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name={d.icon} size={14} color={colors.mutedForeground} />
                <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{d.label}</Text>
              </View>
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{d.value}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* App Info */}
      <Card style={{ marginBottom: 24, gap: 8 }}>
        <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground }}>About</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>App Name</Text>
          <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>GymPro</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Version</Text>
          <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>1.0.0</Text>
        </View>
      </Card>

      {/* Sign out */}
      <TouchableOpacity
        onPress={handleLogout}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: 16,
          backgroundColor: "#FEE2E2",
          borderRadius: colors.radius,
          borderWidth: 1,
          borderColor: "#FECACA",
        }}
        activeOpacity={0.75}
      >
        <Feather name="log-out" size={18} color={colors.destructive} />
        <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.destructive }}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
