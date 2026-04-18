import React, { useMemo } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

export default function TrainerMembers() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, payments } = useGymData();

  const myMembers = useMemo(() =>
    members.filter(m => m.trainerId === user?.trainerId),
    [members, user]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>My Members</Text>
        <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, marginTop: 2 }}>{myMembers.length} member{myMembers.length !== 1 ? "s" : ""} assigned</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {myMembers.length === 0 ? (
          <EmptyState icon="users" title="No members assigned" subtitle="The owner will assign members to you" />
        ) : myMembers.map(m => {
          const memberPayments = payments.filter(p => p.memberId === m.id);
          const hasDue = memberPayments.some(p => p.status === "due");
          return (
            <Card key={m.id} elevated>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 20, fontFamily: "Inter_700Bold", color: colors.primary }}>{m.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{m.name}</Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{m.email ?? m.phone ?? "No contact"}</Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    Joined: {new Date(m.joiningDate).toLocaleDateString()}
                  </Text>
                </View>
                <View style={{ gap: 6, alignItems: "flex-end" }}>
                  <Badge label={m.status === "active" ? "Active" : "Inactive"} variant={m.status === "active" ? "success" : "default"} />
                  {hasDue && <Badge label="Fee Due" variant="destructive" />}
                </View>
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}
