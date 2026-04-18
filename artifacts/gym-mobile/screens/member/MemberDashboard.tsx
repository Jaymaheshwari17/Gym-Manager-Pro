import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Platform, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function MemberDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, trainers, payments, workoutPlans, dietPlans, attendance, progress, reload, isLoading } = useGymData();

  const memberId = user?.memberId;
  const member = useMemo(() => members.find(m => m.id === memberId), [members, memberId]);
  const trainer = useMemo(() => trainers.find(t => t.id === member?.trainerId), [trainers, member]);

  const today = new Date().toISOString().split("T")[0];
  const dayOfWeek = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const todayWorkout = useMemo(() => workoutPlans.find(wp => wp.memberId === memberId && wp.dayOfWeek === dayOfWeek), [workoutPlans, memberId, dayOfWeek]);
  const todayDiet = useMemo(() => dietPlans.find(dp => dp.memberId === memberId && dp.dayOfWeek === dayOfWeek), [dietPlans, memberId, dayOfWeek]);

  const pendingPayments = useMemo(() => payments.filter(p => p.memberId === memberId && p.status === "due"), [payments, memberId]);
  const todayAttendance = useMemo(() => attendance.find(a => a.memberId === memberId && a.date === today), [attendance, memberId, today]);

  const latestWeight = useMemo(() => {
    const memberProgress = progress.filter(p => p.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date));
    return memberProgress[0]?.weight ?? null;
  }, [progress, memberId]);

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
        <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Hello,</Text>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>{user?.name}</Text>
      </View>

      {/* Quick Info */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
        <Card style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <Feather name="user" size={14} color={colors.primary} />
            <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>MY TRAINER</Text>
          </View>
          <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
            {trainer?.name ?? "Unassigned"}
          </Text>
          {trainer?.specialization && (
            <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{trainer.specialization}</Text>
          )}
        </Card>
        <Card style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <Feather name="scale" size={14} color={colors.primary} />
            <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>WEIGHT</Text>
          </View>
          <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground }}>
            {latestWeight ? `${latestWeight} kg` : "—"}
          </Text>
          <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Latest record</Text>
        </Card>
      </View>

      {/* Attendance Status */}
      <Card style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: todayAttendance?.status === "present" ? "#DCFCE7" : "#FEE2E2",
            alignItems: "center", justifyContent: "center"
          }}>
            <Feather
              name={todayAttendance?.status === "present" ? "check" : "x"}
              size={18}
              color={todayAttendance?.status === "present" ? "#16A34A" : "#DC2626"}
            />
          </View>
          <View>
            <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Today's Attendance</Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
              {new Date(today).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </Text>
          </View>
        </View>
        <Badge label={todayAttendance?.status === "present" ? "Present" : "Not Marked"} variant={todayAttendance?.status === "present" ? "success" : "default"} />
      </Card>

      {/* Payment Alert */}
      {pendingPayments.length > 0 && (
        <View
          style={{
            backgroundColor: "#FEF2F2",
            borderRadius: colors.radius,
            padding: 14,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            borderWidth: 1,
            borderColor: "#FECACA",
          }}
        >
          <Feather name="alert-circle" size={20} color={colors.destructive} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.destructive }}>
              Payment Due
            </Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.destructive }}>
              ₹{pendingPayments.reduce((s, p) => s + p.amount, 0).toLocaleString()} pending — {pendingPayments.length} payment{pendingPayments.length > 1 ? "s" : ""}
            </Text>
          </View>
        </View>
      )}

      {/* Today's Workout */}
      <SectionHeader title={`Today's Workout (${dayOfWeek})`} />
      {todayWorkout ? (
        <Card style={{ marginBottom: 16, gap: 10 }}>
          {todayWorkout.exercises.map((ex, i) => (
            <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4, borderBottomWidth: i < todayWorkout.exercises.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_700Bold", color: colors.primary }}>{i + 1}</Text>
                </View>
                <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground }}>{ex.name}</Text>
              </View>
              {ex.sets && (
                <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.primary }}>{ex.sets}×{ex.reps}</Text>
              )}
            </View>
          ))}
          {todayWorkout.notes ? (
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontStyle: "italic" }}>
              Note: {todayWorkout.notes}
            </Text>
          ) : null}
        </Card>
      ) : (
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 8 }}>Rest day — No workout scheduled</Text>
        </Card>
      )}

      {/* Today's Diet */}
      <SectionHeader title="Today's Diet" />
      {todayDiet ? (
        <Card style={{ marginBottom: 16, gap: 10 }}>
          {todayDiet.meals.map((meal, i) => (
            <View key={i} style={{ paddingVertical: 4, borderBottomWidth: i < todayDiet.meals.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground }}>{meal.name}</Text>
                {meal.calories && <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#10B981" }}>{meal.calories} cal</Text>}
              </View>
              {meal.quantity && <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{meal.quantity}</Text>}
            </View>
          ))}
        </Card>
      ) : (
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 8 }}>No diet plan scheduled for today</Text>
        </Card>
      )}
    </ScrollView>
  );
}
