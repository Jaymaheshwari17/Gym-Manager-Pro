import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Platform, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function TrainerDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, workoutPlans, dietPlans, attendance, reload, isLoading } = useGymData();

  const trainerId = user?.trainerId;

  const myMembers = useMemo(() =>
    members.filter(m => m.trainerId === trainerId),
    [members, trainerId]);

  const today = new Date().toISOString().split("T")[0];
  const dayOfWeek = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const todayAttendance = useMemo(() =>
    attendance.filter(a => a.date === today && myMembers.some(m => m.id === a.memberId)),
    [attendance, today, myMembers]);

  const presentToday = todayAttendance.filter(a => a.status === "present").length;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={reload} tintColor={colors.primary} />}
    >
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Welcome back,</Text>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>{user?.name}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
        <StatCard label="My Members" value={myMembers.length} icon="users" />
        <StatCard label="Present Today" value={presentToday} icon="check-circle" iconColor={colors.success} />
      </View>

      <SectionHeader title="My Members" />
      <View style={{ gap: 8, marginBottom: 20 }}>
        {myMembers.map(m => {
          const todayRecord = todayAttendance.find(a => a.memberId === m.id);
          return (
            <Card key={m.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.primary }}>{m.name.charAt(0)}</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{m.name}</Text>
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{m.email ?? m.phone ?? "No contact"}</Text>
                  </View>
                </View>
                <Badge
                  label={todayRecord?.status === "present" ? "Present" : "Absent"}
                  variant={todayRecord?.status === "present" ? "success" : "destructive"}
                />
              </View>
            </Card>
          );
        })}
        {myMembers.length === 0 && (
          <Card>
            <Text style={{ textAlign: "center", fontFamily: "Inter_400Regular", color: colors.mutedForeground, paddingVertical: 16 }}>
              No members assigned yet
            </Text>
          </Card>
        )}
      </View>

      <SectionHeader title={`Today's Plans (${dayOfWeek})`} />
      <View style={{ gap: 8 }}>
        {myMembers.map(m => {
          const wp = workoutPlans.find(w => w.memberId === m.id && w.dayOfWeek === dayOfWeek);
          const dp = dietPlans.find(d => d.memberId === m.id && d.dayOfWeek === dayOfWeek);
          if (!wp && !dp) return null;
          return (
            <Card key={m.id} style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.primary }}>{m.name}</Text>
              {wp && (
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Workout ({wp.exercises.length} exercises)</Text>
                  {wp.exercises.map((ex, i) => (
                    <Text key={i} style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      {ex.name}{ex.sets ? ` — ${ex.sets}×${ex.reps}` : ""}
                    </Text>
                  ))}
                </View>
              )}
              {dp && (
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Diet ({dp.meals.length} meals)</Text>
                  {dp.meals.map((meal, i) => (
                    <Text key={i} style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      {meal.name}{meal.calories ? ` (${meal.calories} cal)` : ""}
                    </Text>
                  ))}
                </View>
              )}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}
