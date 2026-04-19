import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Modal, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

const ROLE_COLORS: Record<string, string> = {
  owner: "#7C3AED",
  trainer: "#2563EB",
  member: "#059669",
};

const ROLE_LABELS: Record<string, string> = {
  owner: "Gym Owner",
  trainer: "Trainer",
  member: "Member",
};

function EditProfileModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { user, updateUser } = useAuth();
  const { ownerProfile, updateOwnerProfile } = useGymData();

  const isOwner = user?.role === "owner";

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [gymName, setGymName] = useState(isOwner ? ownerProfile.gymName : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = "Name must be at least 2 characters";
    if (phone.trim() && phone.trim().length !== 10) e.phone = "Phone must be 10 digits";
    if (isOwner && (!gymName.trim() || gymName.trim().length < 2)) e.gymName = "Gym name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await updateUser({ name: name.trim(), phone: phone.trim() || null });
      if (isOwner) {
        await updateOwnerProfile({ name: name.trim(), phone: phone.trim() || null, gymName: gymName.trim() });
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>Edit Profile</Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
            <Feather name="x" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
          <Input
            label="Full Name *"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            autoCapitalize="words"
            error={errors.name}
          />
          <Input
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            placeholder="10-digit phone"
            keyboardType="phone-pad"
            error={errors.phone}
          />
          {isOwner && (
            <Input
              label="Gym Name *"
              value={gymName}
              onChangeText={setGymName}
              placeholder="Your gym name"
              autoCapitalize="words"
              error={errors.gymName}
            />
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.secondary, borderRadius: 10, padding: 12 }}>
            <Feather name="info" size={14} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, flex: 1 }}>
              Email cannot be changed. Contact support if needed.
            </Text>
          </View>
          <Button title="Save Changes" onPress={handleSave} loading={saving} fullWidth size="lg" style={{ marginTop: 8 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { members, trainers, ownerProfile } = useGymData();
  const [editVisible, setEditVisible] = useState(false);

  const roleColor = ROLE_COLORS[user?.role ?? "member"];

  const details = React.useMemo(() => {
    if (user?.role === "member") {
      const m = members.find(mem => mem.id === user.memberId);
      if (!m) return [];
      return [
        { label: "Joining Date", value: new Date(m.joiningDate).toLocaleDateString(), icon: "calendar" as const },
        { label: "Trainer", value: m.trainerName ?? "Unassigned", icon: "award" as const },
        { label: "Status", value: m.status === "active" ? "Active" : "Inactive", icon: "activity" as const },
      ];
    }
    if (user?.role === "trainer") {
      const t = trainers.find(tr => tr.id === user.trainerId);
      if (!t) return [];
      return [
        { label: "Specialization", value: t.specialization, icon: "award" as const },
        { label: "Members", value: `${members.filter(m => m.trainerId === t.id).length} assigned`, icon: "users" as const },
      ];
    }
    return [
      { label: "Gym Name", value: ownerProfile.gymName, icon: "home" as const },
      { label: "Total Members", value: `${members.length}`, icon: "users" as const },
      { label: "Total Trainers", value: `${trainers.length}`, icon: "award" as const },
    ];
  }, [user, members, trainers, ownerProfile]);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          router.replace("/login");
        }
      }
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: botPad + 80 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>Profile</Text>
        <TouchableOpacity
          onPress={() => setEditVisible(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: colors.primary + "15",
            borderWidth: 1,
            borderColor: colors.primary + "30",
          }}
          activeOpacity={0.7}
        >
          <Feather name="edit-2" size={14} color={colors.primary} />
          <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.primary }}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar & Info */}
      <Card elevated style={{ alignItems: "center", gap: 12, paddingVertical: 28, marginBottom: 16 }}>
        <View
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            backgroundColor: roleColor,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: roleColor,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 14,
            elevation: 8,
          }}
        >
          <Text style={{ fontSize: 34, fontFamily: "Inter_700Bold", color: "#fff" }}>
            {user?.name?.charAt(0) ?? "?"}
          </Text>
        </View>
        <View style={{ alignItems: "center", gap: 6 }}>
          <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground }}>{user?.name}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: roleColor + "15", paddingHorizontal: 14, paddingVertical: 5, borderRadius: 100 }}>
            <Feather name="shield" size={12} color={roleColor} />
            <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: roleColor }}>
              {ROLE_LABELS[user?.role ?? "member"]}
            </Text>
          </View>
          {user?.role === "owner" && (
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
              {ownerProfile.gymName}
            </Text>
          )}
        </View>
        <View style={{ width: "100%", gap: 10 }}>
          {user?.email && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
                <Feather name="mail" size={14} color={colors.mutedForeground} />
              </View>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}>{user.email}</Text>
            </View>
          )}
          {user?.phone && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
                <Feather name="phone" size={14} color={colors.mutedForeground} />
              </View>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}>{user.phone}</Text>
            </View>
          )}
        </View>
      </Card>

      {/* Role-specific details */}
      {details.length > 0 && (
        <Card style={{ marginBottom: 16, gap: 12 }}>
          <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground }}>Details</Text>
          {details.map((d, i) => (
            <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name={d.icon} size={14} color={colors.mutedForeground} />
                <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{d.label}</Text>
              </View>
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{d.value}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* App Info */}
      <Card style={{ marginBottom: 24, gap: 8 }}>
        <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground }}>About</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>App Name</Text>
          <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>GymPro</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Version</Text>
          <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>1.0.0</Text>
        </View>
      </Card>

      {/* Sign out */}
      <TouchableOpacity
        onPress={handleLogout}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: 16,
          backgroundColor: "#FEE2E2",
          borderRadius: colors.radius,
          borderWidth: 1,
          borderColor: "#FECACA",
        }}
        activeOpacity={0.75}
      >
        <Feather name="log-out" size={18} color={colors.destructive} />
        <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.destructive }}>Sign Out</Text>
      </TouchableOpacity>

      <EditProfileModal visible={editVisible} onClose={() => setEditVisible(false)} />
    </ScrollView>
  );
}
