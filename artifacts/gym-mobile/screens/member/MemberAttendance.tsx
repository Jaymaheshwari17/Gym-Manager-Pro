import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo } from "react";
import { Alert, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function MemberAttendance() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { attendance, markAttendance } = useGymData();

  const memberId = user?.memberId;
  const today = new Date().toISOString().split("T")[0];

  const myAttendance = useMemo(() =>
    attendance
      .filter(a => a.memberId === memberId)
      .sort((a, b) => b.date.localeCompare(a.date)),
    [attendance, memberId]);

  const todayRecord = useMemo(() =>
    myAttendance.find(a => a.date === today),
    [myAttendance, today]);

  const presentCount = useMemo(() => myAttendance.filter(a => a.status === "present").length, [myAttendance]);
  const total = myAttendance.length;
  const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  const handleMarkAttendance = () => {
    if (todayRecord?.status === "present") {
      Alert.alert("Already marked", "You've already marked your attendance for today.");
      return;
    }
    Alert.alert("Mark Attendance", "Mark yourself as present for today?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Present",
        onPress: () => {
          markAttendance({ memberId: memberId!, date: today, status: "present", markedBy: "member" });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 16 }}>My Attendance</Text>

        {/* Stats */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
          <Card style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: colors.foreground }}>{presentCount}</Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Days Present</Text>
          </Card>
          <Card style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <Text style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: rate >= 75 ? colors.success : colors.destructive }}>{rate}%</Text>
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Attendance Rate</Text>
          </Card>
        </View>

        {/* Today's Status */}
        <Card style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Today</Text>
              <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                {new Date(today).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </Text>
            </View>
            <Badge
              label={todayRecord?.status === "present" ? "Present" : "Not Marked"}
              variant={todayRecord?.status === "present" ? "success" : "default"}
            />
          </View>
          {todayRecord?.status !== "present" && (
            <Button title="Mark Attendance" onPress={handleMarkAttendance} fullWidth variant="primary" />
          )}
        </Card>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {myAttendance.map(a => (
          <Card key={a.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={{
                  width: 36, height: 36, borderRadius: 10,
                  backgroundColor: a.status === "present" ? "#DCFCE7" : "#FEE2E2",
                  alignItems: "center", justifyContent: "center"
                }}>
                  <Feather name={a.status === "present" ? "check" : "x"} size={16} color={a.status === "present" ? "#16A34A" : "#DC2626"} />
                </View>
                <View>
                  <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                    {new Date(a.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Marked by: {a.markedBy}</Text>
                </View>
              </View>
              <Badge label={a.status === "present" ? "Present" : "Absent"} variant={a.status === "present" ? "success" : "destructive"} />
            </View>
          </Card>
        ))}
        {myAttendance.length === 0 && (
          <Card>
            <Text style={{ textAlign: "center", color: colors.mutedForeground, fontFamily: "Inter_400Regular", paddingVertical: 16 }}>
              No attendance records yet. Mark your first attendance above!
            </Text>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}
