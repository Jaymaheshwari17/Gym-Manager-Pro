import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAuth } from "@/context/AuthContext";
import { type DietPlan, type Exercise, type Meal, type WorkoutPlan, useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function WorkoutPlanModal({
  visible,
  onClose,
  editPlan,
  memberId,
  trainerId,
}: {
  visible: boolean;
  onClose: () => void;
  editPlan?: WorkoutPlan;
  memberId: number;
  trainerId: number;
}) {
  const colors = useColors();
  const { upsertWorkoutPlan } = useGymData();
  const [day, setDay] = useState(editPlan?.dayOfWeek ?? "Monday");
  const [exercises, setExercises] = useState<Exercise[]>(editPlan?.exercises ?? [{ name: "", sets: "", reps: "", notes: "" }]);
  const [notes, setNotes] = useState(editPlan?.notes ?? "");

  const addExercise = () => setExercises([...exercises, { name: "", sets: "", reps: "", notes: "" }]);
  const removeExercise = (i: number) => setExercises(exercises.filter((_, idx) => idx !== i));
  const updateExercise = (i: number, field: keyof Exercise, val: string) => {
    const updated = exercises.map((ex, idx) => idx === i ? { ...ex, [field]: val } : ex);
    setExercises(updated);
  };

  const handleSave = async () => {
    const validExercises = exercises.filter(e => e.name.trim());
    if (validExercises.length === 0) { Alert.alert("Add at least one exercise"); return; }
    await upsertWorkoutPlan({ id: editPlan?.id, memberId, trainerId, dayOfWeek: day, exercises: validExercises, notes });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>{editPlan ? "Edit" : "Add"} Workout Plan</Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 4 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Day of Week</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {DAYS.map(d => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDay(d)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
                      backgroundColor: day === d ? colors.primary : colors.secondary,
                      borderWidth: 1.5,
                      borderColor: day === d ? colors.primary : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: day === d ? "#fff" : colors.foreground }}>{d.slice(0, 3)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Exercises</Text>
            {exercises.map((ex, i) => (
              <View key={i} style={{ backgroundColor: colors.secondary, borderRadius: 10, padding: 12, gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground }}>Exercise {i + 1}</Text>
                  {exercises.length > 1 && (
                    <TouchableOpacity onPress={() => removeExercise(i)} activeOpacity={0.7}>
                      <Feather name="trash-2" size={14} color={colors.destructive} />
                    </TouchableOpacity>
                  )}
                </View>
                <Input placeholder="Exercise name *" value={ex.name} onChangeText={v => updateExercise(i, "name", v)} />
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Input placeholder="Sets" value={ex.sets ?? ""} onChangeText={v => updateExercise(i, "sets", v)} containerStyle={{ flex: 1 }} keyboardType="numeric" />
                  <Input placeholder="Reps" value={ex.reps ?? ""} onChangeText={v => updateExercise(i, "reps", v)} containerStyle={{ flex: 1 }} keyboardType="numeric" />
                </View>
                <Input placeholder="Notes (optional)" value={ex.notes ?? ""} onChangeText={v => updateExercise(i, "notes", v)} />
              </View>
            ))}
            <TouchableOpacity
              onPress={addExercise}
              style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 8, borderWidth: 1.5, borderColor: colors.primary, borderStyle: "dashed" }}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={16} color={colors.primary} />
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.primary }}>Add Exercise</Text>
            </TouchableOpacity>
          </View>

          <Input label="Notes" value={notes} onChangeText={setNotes} placeholder="General notes for this day..." multiline numberOfLines={3} />
          <Button title="Save Plan" onPress={handleSave} fullWidth size="lg" />
        </ScrollView>
      </View>
    </Modal>
  );
}

function DietPlanModal({
  visible,
  onClose,
  editPlan,
  memberId,
  trainerId,
}: {
  visible: boolean;
  onClose: () => void;
  editPlan?: DietPlan;
  memberId: number;
  trainerId: number;
}) {
  const colors = useColors();
  const { upsertDietPlan } = useGymData();
  const [day, setDay] = useState(editPlan?.dayOfWeek ?? "Monday");
  const [meals, setMeals] = useState<Meal[]>(editPlan?.meals ?? [{ name: "", quantity: "", calories: "", notes: "" }]);

  const addMeal = () => setMeals([...meals, { name: "", quantity: "", calories: "", notes: "" }]);
  const removeMeal = (i: number) => setMeals(meals.filter((_, idx) => idx !== i));
  const updateMeal = (i: number, field: keyof Meal, val: string) => {
    setMeals(meals.map((m, idx) => idx === i ? { ...m, [field]: val } : m));
  };

  const handleSave = async () => {
    const validMeals = meals.filter(m => m.name.trim());
    if (validMeals.length === 0) { Alert.alert("Add at least one meal"); return; }
    await upsertDietPlan({ id: editPlan?.id, memberId, trainerId, dayOfWeek: day, meals: validMeals });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>{editPlan ? "Edit" : "Add"} Diet Plan</Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 4 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Day of Week</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {DAYS.map(d => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDay(d)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
                      backgroundColor: day === d ? "#10B981" : colors.secondary,
                      borderWidth: 1.5,
                      borderColor: day === d ? "#10B981" : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: day === d ? "#fff" : colors.foreground }}>{d.slice(0, 3)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Meals</Text>
            {meals.map((m, i) => (
              <View key={i} style={{ backgroundColor: colors.secondary, borderRadius: 10, padding: 12, gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground }}>Meal {i + 1}</Text>
                  {meals.length > 1 && (
                    <TouchableOpacity onPress={() => removeMeal(i)} activeOpacity={0.7}>
                      <Feather name="trash-2" size={14} color={colors.destructive} />
                    </TouchableOpacity>
                  )}
                </View>
                <Input placeholder="Meal name *" value={m.name} onChangeText={v => updateMeal(i, "name", v)} />
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Input placeholder="Quantity" value={m.quantity ?? ""} onChangeText={v => updateMeal(i, "quantity", v)} containerStyle={{ flex: 1 }} />
                  <Input placeholder="Calories" value={m.calories ?? ""} onChangeText={v => updateMeal(i, "calories", v)} containerStyle={{ flex: 1 }} keyboardType="numeric" />
                </View>
                <Input placeholder="Notes" value={m.notes ?? ""} onChangeText={v => updateMeal(i, "notes", v)} />
              </View>
            ))}
            <TouchableOpacity
              onPress={addMeal}
              style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 8, borderWidth: 1.5, borderColor: "#10B981", borderStyle: "dashed" }}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={16} color="#10B981" />
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#10B981" }}>Add Meal</Text>
            </TouchableOpacity>
          </View>
          <Button title="Save Diet Plan" onPress={handleSave} fullWidth size="lg" />
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function TrainerPlans() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, workoutPlans, dietPlans } = useGymData();
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [workoutModal, setWorkoutModal] = useState(false);
  const [dietModal, setDietModal] = useState(false);
  const [editWorkout, setEditWorkout] = useState<WorkoutPlan | undefined>(undefined);
  const [editDiet, setEditDiet] = useState<DietPlan | undefined>(undefined);

  const trainerId = user?.trainerId ?? 0;
  const myMembers = useMemo(() => members.filter(m => m.trainerId === trainerId), [members, trainerId]);
  const activeMember = useMemo(() => selectedMemberId ?? (myMembers[0]?.id ?? null), [selectedMemberId, myMembers]);

  const memberWorkouts = useMemo(() => workoutPlans.filter(wp => wp.memberId === activeMember), [workoutPlans, activeMember]);
  const memberDiets = useMemo(() => dietPlans.filter(dp => dp.memberId === activeMember), [dietPlans, activeMember]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 12 }}>Plans</Text>
        {myMembers.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8, paddingBottom: 8 }}>
              {myMembers.map(m => (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setSelectedMemberId(m.id)}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                    backgroundColor: activeMember === m.id ? colors.primary : colors.card,
                    borderWidth: 1.5,
                    borderColor: activeMember === m.id ? colors.primary : colors.border,
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: activeMember === m.id ? "#fff" : colors.foreground }}>{m.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {myMembers.length === 0 ? (
        <EmptyState icon="users" title="No members assigned" subtitle="Plans will appear here once you have members" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }} showsVerticalScrollIndicator={false}>
          <SectionHeader
            title="Workout Plans"
            actionLabel="Add"
            onAction={() => { setEditWorkout(undefined); setWorkoutModal(true); }}
          />
          {memberWorkouts.length === 0 ? (
            <Card style={{ marginBottom: 16 }}>
              <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 12 }}>No workout plans yet</Text>
            </Card>
          ) : memberWorkouts.map(wp => (
            <Card key={wp.id} style={{ marginBottom: 8 }}>
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Badge label={wp.dayOfWeek} variant="primary" />
                  <TouchableOpacity
                    onPress={() => { setEditWorkout(wp); setWorkoutModal(true); }}
                    activeOpacity={0.7}
                    style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                  >
                    <Feather name="edit-2" size={14} color={colors.primary} />
                    <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.primary }}>Edit</Text>
                  </TouchableOpacity>
                </View>
                {wp.exercises.map((ex, i) => (
                  <View key={i} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground }}>{ex.name}</Text>
                    {ex.sets && <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{ex.sets}×{ex.reps}</Text>}
                  </View>
                ))}
                {wp.notes && <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontStyle: "italic" }}>{wp.notes}</Text>}
              </View>
            </Card>
          ))}

          <SectionHeader
            title="Diet Plans"
            actionLabel="Add"
            onAction={() => { setEditDiet(undefined); setDietModal(true); }}
          />
          {memberDiets.length === 0 ? (
            <Card style={{ marginBottom: 16 }}>
              <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 12 }}>No diet plans yet</Text>
            </Card>
          ) : memberDiets.map(dp => (
            <Card key={dp.id} style={{ marginBottom: 8 }}>
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Badge label={dp.dayOfWeek} variant="warning" />
                  <TouchableOpacity
                    onPress={() => { setEditDiet(dp); setDietModal(true); }}
                    activeOpacity={0.7}
                    style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                  >
                    <Feather name="edit-2" size={14} color={colors.primary} />
                    <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.primary }}>Edit</Text>
                  </TouchableOpacity>
                </View>
                {dp.meals.map((meal, i) => (
                  <View key={i} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground }}>{meal.name}</Text>
                    {meal.calories && <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{meal.calories} cal</Text>}
                  </View>
                ))}
              </View>
            </Card>
          ))}
        </ScrollView>
      )}

      {activeMember && (
        <>
          <WorkoutPlanModal
            visible={workoutModal}
            onClose={() => setWorkoutModal(false)}
            editPlan={editWorkout}
            memberId={activeMember}
            trainerId={trainerId}
          />
          <DietPlanModal
            visible={dietModal}
            onClose={() => setDietModal(false)}
            editPlan={editDiet}
            memberId={activeMember}
            trainerId={trainerId}
          />
        </>
      )}
    </View>
  );
}
