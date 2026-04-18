import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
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
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { StatCard } from "@/components/ui/StatCard";
import { useGymData } from "@/context/GymDataContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "paid" | "due";

function AddPaymentModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { members, addPayment } = useGymData();
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedMemberId) e.member = "Select a member";
    if (!amount.trim() || isNaN(Number(amount)) || Number(amount) <= 0) e.amount = "Enter a valid amount";
    if (!dueDate.trim()) e.dueDate = "Enter due date (YYYY-MM-DD)";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const member = members.find(m => m.id === selectedMemberId);
    await addPayment({
      memberId: selectedMemberId!,
      memberName: member?.name ?? "",
      amount: Number(amount),
      status: "due",
      dueDate: dueDate.trim(),
      paidDate: null,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSelectedMemberId(null); setAmount(""); setDueDate(""); setErrors({});
    onClose();
  };

  const reset = () => { setSelectedMemberId(null); setAmount(""); setDueDate(""); setErrors({}); onClose(); };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>Add Payment</Text>
          <TouchableOpacity onPress={reset} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 4 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>Select Member *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {members.map(m => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setSelectedMemberId(m.id)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
                      backgroundColor: selectedMemberId === m.id ? colors.primary : colors.secondary,
                      borderWidth: 1.5,
                      borderColor: selectedMemberId === m.id ? colors.primary : colors.border,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: selectedMemberId === m.id ? "#fff" : colors.foreground }}>
                      {m.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            {errors.member && <Text style={{ fontSize: 12, color: colors.destructive }}>{errors.member}</Text>}
          </View>
          <Input label="Amount (₹) *" value={amount} onChangeText={setAmount} placeholder="e.g. 2500" keyboardType="numeric" error={errors.amount} />
          <Input label="Due Date (YYYY-MM-DD) *" value={dueDate} onChangeText={setDueDate} placeholder={new Date().toISOString().split("T")[0]} error={errors.dueDate} />
          <Button title="Add Payment" onPress={handleSave} fullWidth size="lg" />
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function OwnerPayments() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { payments, updatePayment } = useGymData();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [addVisible, setAddVisible] = useState(false);

  const stats = useMemo(() => {
    const totalRevenue = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
    const pending = payments.filter(p => p.status === "due").reduce((s, p) => s + p.amount, 0);
    return { totalRevenue, pending };
  }, [payments]);

  const filtered = useMemo(() =>
    payments
      .filter(p => filter === "all" || p.status === filter)
      .filter(p => p.memberName.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [payments, filter, search]);

  const markPaid = (id: number) => {
    Alert.alert("Mark as Paid?", "This will update the payment status to paid.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Mark Paid", onPress: () => {
          updatePayment(id, { status: "paid", paidDate: new Date().toISOString().split("T")[0] });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: topPad + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>Payments</Text>
          <TouchableOpacity
            onPress={() => setAddVisible(true)}
            style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
            activeOpacity={0.7}
          >
            <Feather name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
          <StatCard label="Collected" value={`₹${stats.totalRevenue.toLocaleString()}`} icon="trending-up" iconColor="#10B981" />
          <StatCard label="Pending" value={`₹${stats.pending.toLocaleString()}`} icon="alert-circle" iconColor={colors.destructive} />
        </View>

        <View style={{ flexDirection: "row", backgroundColor: colors.secondary, borderRadius: 10, padding: 3, marginBottom: 12 }}>
          {(["all", "due", "paid"] as Filter[]).map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: filter === f ? colors.card : "transparent", alignItems: "center" }}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: filter === f ? colors.foreground : colors.mutedForeground, textTransform: "capitalize" }}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, gap: 8 }}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={{ flex: 1, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground }}
            placeholder="Search member..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: botPad + 80, gap: 8 }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon="dollar-sign" title="No payments found" subtitle="Add a payment record using the + button" />
        ) : filtered.map(p => {
          const overdue = p.status === "due" && new Date(p.dueDate) < new Date();
          return (
            <Card key={p.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ gap: 3, flex: 1 }}>
                  <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{p.memberName}</Text>
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    Due: {new Date(p.dueDate).toLocaleDateString()}
                  </Text>
                  {p.paidDate && (
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.success }}>
                      Paid: {new Date(p.paidDate).toLocaleDateString()}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: "flex-end", gap: 6 }}>
                  <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>₹{p.amount.toLocaleString()}</Text>
                  <Badge label={overdue ? "Overdue" : p.status === "paid" ? "Paid" : "Due"} variant={p.status === "paid" ? "success" : "destructive"} />
                  {p.status === "due" && (
                    <TouchableOpacity onPress={() => markPaid(p.id)} activeOpacity={0.7}>
                      <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.primary }}>Mark Paid</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </Card>
          );
        })}
      </ScrollView>

      <AddPaymentModal visible={addVisible} onClose={() => setAddVisible(false)} />
    </View>
  );
}
