import React, { useMemo, useState } from "react";
import { Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
type PlanTab = "workout" | "diet";

export default function MemberPlans() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { workoutPlans, dietPlans } = useGymData();
  const [tab, setTab] = useState<PlanTab>("workout");
  const [selectedDay, setSelectedDay] = useState(new Date().toLocaleDateString("en-US", { weekday: "long" }));

  const memberId = user?.memberId;

  const myWorkouts = useMemo(() => workoutPlans.filter(wp => wp.memberId === memberId), [workoutPlans, memberId]);
  const myDiets = useMemo(() => dietPlans.filter(dp => dp.memberId === memberId), [dietPlans, memberId]);

  const currentWorkout = useMemo(() => myWorkouts.find(wp => wp.dayOfWeek === selectedDay), [myWorkouts, selectedDay]);
  const currentDiet = useMemo(() => myDiets.find(dp => dp.dayOfWeek === selectedDay), [myDiets, selectedDay]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 12 }}>My Plans</Text>
        <View style={{ flexDirection: "row", backgroundColor: colors.secondary, borderRadius: 10, padding: 3, marginBottom: 12 }}>
          {(["workout", "diet"] as PlanTab[]).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: tab === t ? colors.card : "transparent", alignItems: "center" }}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: tab === t ? colors.foreground : colors.mutedForeground, textTransform: "capitalize" }}>
                {t === "workout" ? "Workout" : "Diet"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8, paddingBottom: 4 }}>
            {DAYS.map(d => {
              const hasWorkout = myWorkouts.some(w => w.dayOfWeek === d);
              const hasDiet = myDiets.some(di => di.dayOfWeek === d);
              const hasContent = tab === "workout" ? hasWorkout : hasDiet;
              return (
                <TouchableOpacity
                  key={d}
                  onPress={() => setSelectedDay(d)}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
                    backgroundColor: selectedDay === d ? colors.primary : colors.card,
                    borderWidth: 1.5,
                    borderColor: selectedDay === d ? colors.primary : hasContent ? colors.primary + "40" : colors.border,
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: selectedDay === d ? "#fff" : colors.foreground }}>
                    {d.slice(0, 3)}
                  </Text>
                  {hasContent && selectedDay !== d && (
                    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, alignSelf: "center", marginTop: 3 }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }} showsVerticalScrollIndicator={false}>
        {tab === "workout" ? (
          currentWorkout ? (
            <View>
              <SectionHeader title={`${currentWorkout.dayOfWeek} Workout`} />
              <View style={{ gap: 8 }}>
                {currentWorkout.exercises.map((ex, i) => (
                  <Card key={i}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 14, fontFamily: "Inter_700Bold", color: colors.primary }}>{i + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{ex.name}</Text>
                        {ex.sets && (
                          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                            {ex.sets} sets × {ex.reps} reps
                          </Text>
                        )}
                        {ex.notes && <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontStyle: "italic" }}>{ex.notes}</Text>}
                      </View>
                    </View>
                  </Card>
                ))}
                {currentWorkout.notes ? (
                  <Card style={{ backgroundColor: colors.accent }}>
                    <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.accentForeground, fontStyle: "italic" }}>
                      Trainer note: {currentWorkout.notes}
                    </Text>
                  </Card>
                ) : null}
              </View>
            </View>
          ) : (
            <EmptyState icon="coffee" title="Rest Day" subtitle="No workout planned for this day. Rest and recover!" />
          )
        ) : (
          currentDiet ? (
            <View>
              <SectionHeader title={`${currentDiet.dayOfWeek} Diet`} />
              <View style={{ gap: 8 }}>
                {currentDiet.meals.map((meal, i) => (
                  <Card key={i}>
                    <View style={{ gap: 4 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{meal.name}</Text>
                        {meal.calories && <Badge label={`${meal.calories} cal`} variant="success" />}
                      </View>
                      {meal.quantity && <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Quantity: {meal.quantity}</Text>}
                      {meal.notes && <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontStyle: "italic" }}>{meal.notes}</Text>}
                    </View>
                  </Card>
                ))}
              </View>
            </View>
          ) : (
            <EmptyState icon="coffee" title="No Diet Plan" subtitle="No diet plan for this day." />
          )
        )}
      </ScrollView>
    </View>
  );
}
