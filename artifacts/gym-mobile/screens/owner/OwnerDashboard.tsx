import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function OwnerDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, payments, trainers, attendance, reload, isLoading } = useGymData();

  const stats = useMemo(() => {
    const activeMembers = members.filter(m => m.status === "active").length;
    const totalRevenue = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
    const pendingPayments = payments.filter(p => p.status === "due").length;
    const today = new Date().toISOString().split("T")[0];
    const todayPresent = attendance.filter(a => a.date === today && a.status === "present").length;
    return { totalMembers: members.length, activeMembers, totalRevenue, pendingPayments, todayPresent, totalTrainers: trainers.length };
  }, [members, payments, trainers, attendance]);

  const dueSoon = useMemo(() => {
    const now = new Date();
    return payments
      .filter(p => p.status === "due")
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);
  }, [payments]);

  const recentMembers = useMemo(() =>
    [...members].sort((a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime()).slice(0, 5),
    [members]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: botPad + 80, paddingHorizontal: 16, gap: 0 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={reload} tintColor={colors.primary} />}
    >
      {/* Greeting */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Good morning,</Text>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>{user?.name}</Text>
      </View>

      {/* Stats Grid */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
        <StatCard label="Total Members" value={stats.totalMembers} icon="users" />
        <StatCard label="Active" value={stats.activeMembers} icon="user-check" iconColor={colors.success} />
      </View>
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
        <StatCard
          label="Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          icon="trending-up"
          iconColor="#10B981"
          subtitle="Total collected"
        />
        <StatCard
          label="Pending"
          value={stats.pendingPayments}
          icon="alert-circle"
          iconColor={colors.destructive}
          subtitle="Payments due"
        />
      </View>

      {/* Quick stats row */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
        <Card style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
            <Feather name="check-circle" size={18} color={colors.primary} />
          </View>
          <View>
            <Text style={{ fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground }}>{stats.todayPresent}</Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Present Today</Text>
          </View>
        </Card>
        <Card style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "#7C3AED20", alignItems: "center", justifyContent: "center" }}>
            <Feather name="award" size={18} color="#7C3AED" />
          </View>
          <View>
            <Text style={{ fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground }}>{stats.totalTrainers}</Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Trainers</Text>
          </View>
        </Card>
      </View>

      {/* Pending Payments */}
      {dueSoon.length > 0 && (
        <View style={{ marginBottom: 24 }}>
          <SectionHeader title="Payments Due" />
          <View style={{ gap: 8 }}>
            {dueSoon.map(p => {
              const overdue = new Date(p.dueDate) < new Date();
              return (
                <Card key={p.id}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ gap: 2 }}>
                      <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{p.memberName}</Text>
                      <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                        Due: {new Date(p.dueDate).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 4 }}>
                      <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>₹{p.amount.toLocaleString()}</Text>
                      <Badge label={overdue ? "Overdue" : "Due"} variant="destructive" />
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        </View>
      )}

      {/* Recent Members */}
      <View style={{ marginBottom: 24 }}>
        <SectionHeader title="Recent Members" />
        <View style={{ gap: 8 }}>
          {recentMembers.map(m => (
            <Card key={m.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: colors.primary + "20",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.primary }}>
                      {m.name.charAt(0)}
                    </Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{m.name}</Text>
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      {m.trainerName ?? "No trainer"}
                    </Text>
                  </View>
                </View>
                <Badge label={m.status === "active" ? "Active" : "Inactive"} variant={m.status === "active" ? "success" : "default"} />
              </View>
            </Card>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
