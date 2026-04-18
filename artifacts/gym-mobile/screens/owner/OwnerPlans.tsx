import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function OwnerPlans() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { workoutPlans, dietPlans, members, trainers } = useGymData();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const getMemberName = (id: number) => members.find(m => m.id === id)?.name ?? "Unknown";
  const getTrainerName = (id: number) => trainers.find(t => t.id === id)?.name ?? "Unknown";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 20 }}>Plans Overview</Text>

      <SectionHeader title="Workout Plans" />
      {workoutPlans.length === 0 ? (
        <EmptyState icon="activity" title="No workout plans" subtitle="Trainers can create plans for their members" />
      ) : workoutPlans.map(wp => (
        <Card key={wp.id} style={{ marginBottom: 8 }}>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{getMemberName(wp.memberId)}</Text>
              <Badge label={wp.dayOfWeek} variant="primary" />
            </View>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
              Trainer: {getTrainerName(wp.trainerId)} · {wp.exercises.length} exercises
            </Text>
            {wp.exercises.slice(0, 2).map((ex, i) => (
              <Text key={i} style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.foreground }}>
                {ex.name}{ex.sets ? ` - ${ex.sets} sets × ${ex.reps} reps` : ""}
              </Text>
            ))}
            {wp.exercises.length > 2 && (
              <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>+{wp.exercises.length - 2} more</Text>
            )}
          </View>
        </Card>
      ))}

      <SectionHeader title="Diet Plans" />
      {dietPlans.length === 0 ? (
        <EmptyState icon="coffee" title="No diet plans" subtitle="Trainers can create diet plans for their members" />
      ) : dietPlans.map(dp => (
        <Card key={dp.id} style={{ marginBottom: 8 }}>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{getMemberName(dp.memberId)}</Text>
              <Badge label={dp.dayOfWeek} variant="warning" />
            </View>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
              Trainer: {getTrainerName(dp.trainerId)} · {dp.meals.length} meals
            </Text>
            {dp.meals.slice(0, 2).map((meal, i) => (
              <Text key={i} style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.foreground }}>
                {meal.name}{meal.calories ? ` (${meal.calories} cal)` : ""}
              </Text>
            ))}
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
