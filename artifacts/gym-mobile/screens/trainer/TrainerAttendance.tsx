import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function TrainerAttendance() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, attendance } = useGymData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const myMembers = useMemo(() =>
    members.filter(m => m.trainerId === user?.trainerId),
    [members, user]);

  const dates = useMemo(() => {
    const d = new Set(attendance.map(a => a.date));
    const last7: string[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(Date.now() - i * 86400000).toISOString().split("T")[0];
      last7.push(date);
    }
    return last7;
  }, [attendance]);

  const dayAttendance = useMemo(() =>
    attendance.filter(a => a.date === selectedDate && myMembers.some(m => m.id === a.memberId)),
    [attendance, selectedDate, myMembers]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 12 }}>Attendance</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8, paddingBottom: 8 }}>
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
                <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: selectedDate === d ? "#fff" : colors.foreground }}>
                  {new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {dayAttendance.length === 0 ? (
          <EmptyState icon="calendar" title="No records" subtitle="No attendance records for this date" />
        ) : dayAttendance.map(a => {
          const member = myMembers.find(m => m.id === a.memberId);
          return (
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
                    <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{member?.name ?? "Unknown"}</Text>
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Marked by: {a.markedBy}</Text>
                  </View>
                </View>
                <Badge label={a.status === "present" ? "Present" : "Absent"} variant={a.status === "present" ? "success" : "destructive"} />
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}
