import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function OwnerAttendance() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { attendance, members, updateAttendance } = useGymData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const dates = useMemo(() => {
    const d = new Set(attendance.map(a => a.date));
    return Array.from(d).sort((a, b) => b.localeCompare(a)).slice(0, 7);
  }, [attendance]);

  const dayAttendance = useMemo(() =>
    attendance.filter(a => a.date === selectedDate),
    [attendance, selectedDate]);

  const getMemberName = (id: number) => members.find(m => m.id === id)?.name ?? "Unknown";

  const toggle = (id: number, current: "present" | "absent") => {
    updateAttendance(id, { status: current === "present" ? "absent" : "present", markedBy: "owner" });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.background }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 16 }}>Attendance</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 0 }}>
          <View style={{ flexDirection: "row", gap: 8, paddingBottom: 12 }}>
            {dates.map(d => (
              <TouchableOpacity
                key={d}
                onPress={() => setSelectedDate(d)}
                style={{
                  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
                  backgroundColor: selectedDate === d ? colors.primary : colors.card,
                  borderWidth: 1.5,
                  borderColor: selectedDate === d ? colors.primary : colors.border,
                }}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: selectedDate === d ? "#fff" : colors.foreground }}>
                  {new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {dayAttendance.length === 0 ? (
          <EmptyState icon="calendar" title="No attendance records" subtitle={`No records for ${new Date(selectedDate).toLocaleDateString()}`} />
        ) : dayAttendance.map(a => (
          <Card key={a.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: a.status === "present" ? "#DCFCE7" : "#FEE2E2",
                  alignItems: "center", justifyContent: "center"
                }}>
                  <Feather name={a.status === "present" ? "check" : "x"} size={18} color={a.status === "present" ? "#16A34A" : "#DC2626"} />
                </View>
                <View>
                  <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{getMemberName(a.memberId)}</Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Marked by: {a.markedBy}</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => toggle(a.id, a.status)}
                style={{
                  paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                  backgroundColor: a.status === "present" ? "#FEE2E2" : "#DCFCE7",
                }}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: a.status === "present" ? "#DC2626" : "#16A34A" }}>
                  {a.status === "present" ? "Mark Absent" : "Mark Present"}
                </Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
