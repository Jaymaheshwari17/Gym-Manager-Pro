import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import { Alert, Dimensions, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CHART_WIDTH = width - 64;
const CHART_HEIGHT = 160;

function WeightChart({ data }: { data: { date: string; weight: number }[] }) {
  const colors = useColors();
  if (data.length < 2) return null;

  const weights = data.map(d => d.weight);
  const min = Math.min(...weights) - 1;
  const max = Math.max(...weights) + 1;
  const range = max - min || 1;

  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * CHART_WIDTH,
    y: CHART_HEIGHT - ((d.weight - min) / range) * CHART_HEIGHT,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <View style={{ marginTop: 8 }}>
      <View style={{ height: CHART_HEIGHT + 20, position: "relative" }}>
        {/* Y axis labels */}
        <Text style={{ position: "absolute", left: 0, top: 0, fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
          {max.toFixed(1)}
        </Text>
        <Text style={{ position: "absolute", left: 0, bottom: 20, fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
          {min.toFixed(1)}
        </Text>

        {/* SVG-like chart using Absolute positioned Views */}
        <View style={{ position: "absolute", left: 32, right: 0, top: 0, height: CHART_HEIGHT }}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(f => (
            <View
              key={f}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: f * CHART_HEIGHT,
                height: 1,
                backgroundColor: colors.border,
              }}
            />
          ))}

          {/* Line segments */}
          {points.slice(1).map((p, i) => {
            const prev = points[i];
            const dx = p.x - prev.x;
            const dy = p.y - prev.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            return (
              <View
                key={i}
                style={{
                  position: "absolute",
                  left: prev.x,
                  top: prev.y - 1,
                  width: len,
                  height: 2.5,
                  backgroundColor: colors.primary,
                  transformOrigin: "0 50%",
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            );
          })}

          {/* Data points */}
          {points.map((p, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: p.x - 5,
                top: p.y - 5,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: colors.primary,
                borderWidth: 2,
                borderColor: colors.card,
              }}
            />
          ))}
        </View>

        {/* X axis labels */}
        <View style={{ position: "absolute", bottom: 0, left: 32, right: 0, flexDirection: "row", justifyContent: "space-between" }}>
          {[data[0], data[Math.floor(data.length / 2)], data[data.length - 1]].map((d, i) => (
            <Text key={i} style={{ fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
              {new Date(d.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function MemberProgress() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { progress, addProgress } = useGymData();
  const [weight, setWeight] = useState("");
  const [weightError, setWeightError] = useState("");
  const [adding, setAdding] = useState(false);

  const memberId = user?.memberId;

  const myProgress = useMemo(() =>
    progress
      .filter(p => p.memberId === memberId)
      .sort((a, b) => a.date.localeCompare(b.date)),
    [progress, memberId]);

  const latest = myProgress[myProgress.length - 1];
  const earliest = myProgress[0];
  const change = latest && earliest && latest.id !== earliest.id ? (latest.weight - earliest.weight) : null;

  const handleAdd = async () => {
    const val = parseFloat(weight);
    if (isNaN(val) || val <= 0 || val > 500) {
      setWeightError("Enter a valid weight (1–500 kg)");
      return;
    }
    setWeightError("");
    setAdding(true);
    try {
      await addProgress({ memberId: memberId!, date: new Date().toISOString().split("T")[0], weight: val });
      setWeight("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      setAdding(false);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 0 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 16 }}>Progress</Text>

      {/* Summary */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
        <Card style={{ flex: 1, alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: colors.foreground }}>
            {latest?.weight ?? "—"}
          </Text>
          <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Current (kg)</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: change !== null ? (change < 0 ? colors.success : colors.destructive) : colors.foreground }}>
            {change !== null ? `${change > 0 ? "+" : ""}${change.toFixed(1)}` : "—"}
          </Text>
          <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Total Change</Text>
        </Card>
      </View>

      {/* Add Weight */}
      <Card style={{ marginBottom: 16, gap: 12 }}>
        <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>Log Today's Weight</Text>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
          <Input
            placeholder="Enter weight in kg"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            error={weightError}
            containerStyle={{ flex: 1 }}
          />
          <Button title="Add" onPress={handleAdd} loading={adding} style={{ paddingHorizontal: 20, paddingVertical: 12.5 }} />
        </View>
      </Card>

      {/* Chart */}
      {myProgress.length >= 2 && (
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 4 }}>Weight Trend</Text>
          <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, marginBottom: 8 }}>
            {myProgress.length} records over {Math.ceil((new Date(myProgress[myProgress.length - 1].date).getTime() - new Date(myProgress[0].date).getTime()) / 86400000)} days
          </Text>
          <WeightChart data={myProgress} />
        </Card>
      )}

      {/* History */}
      <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 10 }}>History</Text>
      <View style={{ gap: 8 }}>
        {[...myProgress].reverse().map((p, i) => {
          const idx = myProgress.findIndex(x => x.id === p.id);
          const prev = idx > 0 ? myProgress[idx - 1] : null;
          const diff = prev ? p.weight - prev.weight : null;
          return (
            <Card key={p.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
                    <Feather name="activity" size={16} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                      {new Date(p.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                    </Text>
                    {diff !== null && (
                      <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: diff < 0 ? colors.success : colors.destructive }}>
                        {diff > 0 ? "+" : ""}{diff.toFixed(1)} kg
                      </Text>
                    )}
                  </View>
                </View>
                <Text style={{ fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground }}>{p.weight} kg</Text>
              </View>
            </Card>
          );
        })}
        {myProgress.length === 0 && (
          <Card>
            <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 16 }}>
              No weight records yet. Log your first weight above!
            </Text>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}
