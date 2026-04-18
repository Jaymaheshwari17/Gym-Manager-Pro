import { useAuth } from "@/context/AuthContext";
import OwnerDashboard from "@/screens/owner/OwnerDashboard";
import TrainerDashboard from "@/screens/trainer/TrainerDashboard";
import MemberDashboard from "@/screens/member/MemberDashboard";
import React from "react";
import { View, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const { user, isLoading } = useAuth();
  const colors = useColors();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user?.role === "owner") return <OwnerDashboard />;
  if (user?.role === "trainer") return <TrainerDashboard />;
  if (user?.role === "member") return <MemberDashboard />;
  return null;
}
