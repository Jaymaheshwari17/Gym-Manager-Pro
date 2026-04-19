import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CredentialCard } from "@/components/CredentialCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

type Tab = "members" | "trainers";
type StatusFilter = "all" | "active" | "inactive";

function AddTrainerModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { addTrainer, trainers } = useGymData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [credential, setCredential] = useState<{ name: string; identifier: string; password: string } | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (!email.trim() && !phone.trim()) e.email = "Email or phone is required";
    if (email.trim() && !/\S+@\S+\.\S+/.test(email)) e.email = "Invalid email";
    if (phone.trim() && phone.trim().length !== 10) e.phone = "Phone must be 10 digits";
    if (!password.trim() || password.trim().length < 6) e.password = "Password must be at least 6 characters";
    if (email.trim() && trainers.some(t => t.email === email.trim())) e.email = "Email already exists";
    if (phone.trim() && trainers.some(t => t.phone === phone.trim())) e.phone = "Phone already exists";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const userId = Date.now();
    await addTrainer({
      userId,
      name: name.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      specialization: specialization.trim() || "General Fitness",
      password: password.trim(),
    });
    setCredential({ name: name.trim(), identifier: email.trim() || phone.trim(), password: password.trim() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const reset = () => {
    setName(""); setEmail(""); setPhone(""); setSpecialization(""); setPassword("");
    setErrors({}); setCredential(null); onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>Add Trainer</Text>
          <TouchableOpacity onPress={reset} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
          {credential ? (
            <View style={{ gap: 16 }}>
              <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.success, textAlign: "center" }}>Trainer added successfully!</Text>
              <CredentialCard name={credential.name} identifier={credential.identifier} password={credential.password} role="Trainer" roleColor="#2563EB" />
              <Button title="Done" onPress={reset} fullWidth />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <Input label="Full Name *" value={name} onChangeText={setName} placeholder="e.g. John Smith" error={errors.name} />
              <Input label="Email" value={email} onChangeText={setEmail} placeholder="trainer@gym.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
              <Input label="Phone (10 digits)" value={phone} onChangeText={setPhone} placeholder="9876543210" keyboardType="phone-pad" error={errors.phone} />
              <Input label="Specialization" value={specialization} onChangeText={setSpecialization} placeholder="e.g. Strength & Conditioning" />
              <Input label="Password *" value={password} onChangeText={setPassword} placeholder="Min 6 characters" secureTextEntry error={errors.password} />
              <Button title="Add Trainer" onPress={handleSave} fullWidth size="lg" style={{ marginTop: 8 }} />
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function AddMemberModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { addMember, members, trainers } = useGymData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedTrainerId, setSelectedTrainerId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [credential, setCredential] = useState<{ name: string; identifier: string; password: string } | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (!email.trim() && !phone.trim()) e.email = "Email or phone is required";
    if (email.trim() && !/\S+@\S+\.\S+/.test(email)) e.email = "Invalid email";
    if (phone.trim() && phone.trim().length !== 10) e.phone = "Phone must be 10 digits";
    if (!password.trim() || password.trim().length < 6) e.password = "Password must be at least 6 characters";
    if (!joiningDate.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) e.joiningDate = "Enter date as YYYY-MM-DD";
    if (email.trim() && members.some(m => m.email === email.trim())) e.email = "Email already exists";
    if (phone.trim() && members.some(m => m.phone === phone.trim())) e.phone = "Phone already exists";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const trainer = trainers.find(t => t.id === selectedTrainerId);
    const userId = Date.now();
    await addMember({
      userId,
      name: name.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      trainerId: selectedTrainerId,
      trainerName: trainer?.name ?? null,
      joiningDate: joiningDate.trim(),
      status: "active",
      password: password.trim(),
    });
    setCredential({ name: name.trim(), identifier: email.trim() || phone.trim(), password: password.trim() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const reset = () => {
    setName(""); setEmail(""); setPhone(""); setPassword(""); setSelectedTrainerId(null);
    setJoiningDate(new Date().toISOString().split("T")[0]);
    setErrors({}); setCredential(null); onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>Add Member</Text>
          <TouchableOpacity onPress={reset} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
          {credential ? (
            <View style={{ gap: 16 }}>
              <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.success, textAlign: "center" }}>Member added successfully!</Text>
              <CredentialCard name={credential.name} identifier={credential.identifier} password={credential.password} role="Member" roleColor="#059669" />
              <Button title="Done" onPress={reset} fullWidth />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <Input label="Full Name *" value={name} onChangeText={setName} placeholder="e.g. Jane Doe" error={errors.name} />
              <Input label="Email" value={email} onChangeText={setEmail} placeholder="member@email.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
              <Input label="Phone (10 digits)" value={phone} onChangeText={setPhone} placeholder="9876543210" keyboardType="phone-pad" error={errors.phone} />
              <Input label="Password *" value={password} onChangeText={setPassword} placeholder="Min 6 characters" secureTextEntry error={errors.password} />
              <Input
                label="Joining Date *"
                value={joiningDate}
                onChangeText={setJoiningDate}
                placeholder="YYYY-MM-DD"
                error={errors.joiningDate}
                keyboardType="numbers-and-punctuation"
              />

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Assign Trainer</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => setSelectedTrainerId(null)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
                      backgroundColor: selectedTrainerId === null ? colors.secondary : colors.secondary,
                      borderWidth: 1.5,
                      borderColor: selectedTrainerId === null ? colors.mutedForeground : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: selectedTrainerId === null ? colors.foreground : colors.mutedForeground }}>
                      None
                    </Text>
                  </TouchableOpacity>
                  {trainers.map(t => (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setSelectedTrainerId(t.id === selectedTrainerId ? null : t.id)}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
                        backgroundColor: selectedTrainerId === t.id ? colors.primary : colors.secondary,
                        borderWidth: 1.5,
                        borderColor: selectedTrainerId === t.id ? colors.primary : colors.border,
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: selectedTrainerId === t.id ? "#fff" : colors.foreground }}>
                        {t.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <Button title="Add Member" onPress={handleSave} fullWidth size="lg" style={{ marginTop: 8 }} />
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function OwnerMembers() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { members, trainers, updateMember } = useGymData();
  const [tab, setTab] = useState<Tab>("members");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [trainerFilter, setTrainerFilter] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [addMemberVisible, setAddMemberVisible] = useState(false);
  const [addTrainerVisible, setAddTrainerVisible] = useState(false);

  const filteredMembers = useMemo(() => {
    return members
      .filter(m =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        (m.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (m.phone ?? "").includes(search)
      )
      .filter(m => statusFilter === "all" || m.status === statusFilter)
      .filter(m => trainerFilter === null || m.trainerId === trainerFilter);
  }, [members, search, statusFilter, trainerFilter]);

  const filteredTrainers = useMemo(() =>
    trainers.filter(t =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.email ?? "").toLowerCase().includes(search.toLowerCase())
    ), [trainers, search]);

  const hasActiveFilters = statusFilter !== "all" || trainerFilter !== null;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>People</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {tab === "members" && (
              <TouchableOpacity
                onPress={() => setShowFilters(!showFilters)}
                style={{
                  width: 36, height: 36, borderRadius: 10,
                  backgroundColor: hasActiveFilters ? colors.primary + "20" : colors.secondary,
                  alignItems: "center", justifyContent: "center",
                  borderWidth: hasActiveFilters ? 1.5 : 0,
                  borderColor: hasActiveFilters ? colors.primary : "transparent",
                }}
                activeOpacity={0.7}
              >
                <Feather name="filter" size={18} color={hasActiveFilters ? colors.primary : colors.foreground} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => tab === "members" ? setAddMemberVisible(true) : setAddTrainerVisible(true)}
              style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tabs */}
        <View style={{ flexDirection: "row", backgroundColor: colors.secondary, borderRadius: 10, padding: 3, marginBottom: 12 }}>
          {(["members", "trainers"] as Tab[]).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => { setTab(t); setShowFilters(false); }}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: tab === t ? colors.card : "transparent", alignItems: "center" }}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: tab === t ? colors.foreground : colors.mutedForeground, textTransform: "capitalize" }}>
                {t} ({t === "members" ? members.length : trainers.length})
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search */}
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, gap: 8, marginBottom: showFilters && tab === "members" ? 12 : 0 }}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={{ flex: 1, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}
            placeholder="Search by name, email or phone..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <Feather name="x-circle" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters Panel */}
        {showFilters && tab === "members" && (
          <View style={{ gap: 10, paddingTop: 4 }}>
            {/* Status Filter */}
            <View style={{ gap: 6 }}>
              <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Status</Text>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {(["all", "active", "inactive"] as StatusFilter[]).map(s => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setStatusFilter(s)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                      backgroundColor: statusFilter === s ? colors.primary : colors.secondary,
                      borderWidth: 1,
                      borderColor: statusFilter === s ? colors.primary : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: statusFilter === s ? "#fff" : colors.foreground, textTransform: "capitalize" }}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Trainer Filter */}
            <View style={{ gap: 6 }}>
              <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Trainer</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <TouchableOpacity
                    onPress={() => setTrainerFilter(null)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                      backgroundColor: trainerFilter === null ? colors.primary : colors.secondary,
                      borderWidth: 1,
                      borderColor: trainerFilter === null ? colors.primary : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: trainerFilter === null ? "#fff" : colors.foreground }}>All</Text>
                  </TouchableOpacity>
                  {trainers.map(t => (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setTrainerFilter(t.id === trainerFilter ? null : t.id)}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                        backgroundColor: trainerFilter === t.id ? colors.primary : colors.secondary,
                        borderWidth: 1,
                        borderColor: trainerFilter === t.id ? colors.primary : colors.border,
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: trainerFilter === t.id ? "#fff" : colors.foreground }}>{t.name}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    onPress={() => setTrainerFilter(-1)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                      backgroundColor: trainerFilter === -1 ? colors.primary : colors.secondary,
                      borderWidth: 1,
                      borderColor: trainerFilter === -1 ? colors.primary : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: trainerFilter === -1 ? "#fff" : colors.foreground }}>Unassigned</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>

            {hasActiveFilters && (
              <TouchableOpacity
                onPress={() => { setStatusFilter("all"); setTrainerFilter(null); }}
                style={{ flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" }}
                activeOpacity={0.7}
              >
                <Feather name="x" size={12} color={colors.destructive} />
                <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.destructive }}>Clear filters</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {tab === "members" ? (
          filteredMembers.length === 0 ? (
            <EmptyState icon="users" title={hasActiveFilters ? "No members match filters" : "No members found"} subtitle={hasActiveFilters ? "Try adjusting your filters" : "Add your first member using the + button"} />
          ) : filteredMembers.map(m => (
            <Card key={m.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary + "20", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.primary }}>{m.name.charAt(0)}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{m.name}</Text>
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      {m.email ?? m.phone ?? "No contact"}
                    </Text>
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      Trainer: {m.trainerName ?? "Unassigned"}
                    </Text>
                    <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                      Joined: {new Date(m.joiningDate).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={{ gap: 6, alignItems: "flex-end" }}>
                  <Badge label={m.status === "active" ? "Active" : "Inactive"} variant={m.status === "active" ? "success" : "default"} />
                  <TouchableOpacity
                    onPress={() => updateMember(m.id, { status: m.status === "active" ? "inactive" : "active" })}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.primary }}>Toggle</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          filteredTrainers.length === 0 ? (
            <EmptyState icon="award" title="No trainers found" subtitle="Add your first trainer using the + button" />
          ) : filteredTrainers.map(t => (
            <Card key={t.id}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#7C3AED20", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: "#7C3AED" }}>{t.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{t.name}</Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    {t.email ?? t.phone ?? "No contact"}
                  </Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>{t.specialization}</Text>
                  <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    {members.filter(m => m.trainerId === t.id).length} member(s) assigned
                  </Text>
                </View>
                <Badge label="Trainer" variant="primary" />
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <AddMemberModal visible={addMemberVisible} onClose={() => setAddMemberVisible(false)} />
      <AddTrainerModal visible={addTrainerVisible} onClose={() => setAddTrainerVisible(false)} />
    </View>
  );
}
