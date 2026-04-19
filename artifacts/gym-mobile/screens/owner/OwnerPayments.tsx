import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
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

const PLANS = [
  { months: 1, label: "1 Month", price: 1500 },
  { months: 3, label: "3 Months", price: 3500 },
  { months: 6, label: "6 Months", price: 6000 },
  { months: 12, label: "12 Months", price: 9000 },
];

function AddPaymentModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { members, addPayment } = useGymData();
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<typeof PLANS[0] | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [discount, setDiscount] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split("T")[0];
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const baseAmount = selectedPlan ? selectedPlan.price : (parseFloat(customAmount) || 0);
  const discountAmt = parseFloat(discount) || 0;
  const finalAmount = Math.max(0, baseAmount - discountAmt);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedMemberId) e.member = "Select a member";
    if (!selectedPlan && (!customAmount.trim() || isNaN(Number(customAmount)) || Number(customAmount) <= 0))
      e.amount = "Select a plan or enter a valid amount";
    if (discountAmt < 0 || discountAmt > baseAmount) e.discount = "Discount cannot exceed plan amount";
    if (!dueDate.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) e.dueDate = "Enter date as YYYY-MM-DD";
    if (finalAmount <= 0) e.amount = "Final amount must be greater than 0";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const member = members.find(m => m.id === selectedMemberId);
    await addPayment({
      memberId: selectedMemberId!,
      memberName: member?.name ?? "",
      amount: finalAmount,
      planMonths: selectedPlan?.months ?? null,
      discount: discountAmt,
      status: "due",
      dueDate: dueDate.trim(),
      paidDate: null,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    reset();
  };

  const reset = () => {
    setSelectedMemberId(null);
    setSelectedPlan(null);
    setCustomAmount("");
    setDiscount("");
    setDueDate(() => {
      const d = new Date();
      d.setMonth(d.getMonth() + 1);
      return d.toISOString().split("T")[0];
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground }}>Add Payment</Text>
          <TouchableOpacity onPress={reset} activeOpacity={0.7}><Feather name="x" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }} keyboardShouldPersistTaps="handled">

          {/* Member selector */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Select Member *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {members.map(m => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setSelectedMemberId(m.id)}
                    style={{
                      paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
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

          {/* Plan selector */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Membership Plan</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {PLANS.map(plan => {
                const isSelected = selectedPlan?.months === plan.months;
                return (
                  <TouchableOpacity
                    key={plan.months}
                    onPress={() => { setSelectedPlan(isSelected ? null : plan); setCustomAmount(""); }}
                    activeOpacity={0.8}
                    style={{ flex: 1, minWidth: "45%", borderRadius: 12, overflow: "hidden" }}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={["#2563EB", "#1D4ED8"]}
                        style={{ padding: 14, alignItems: "center", gap: 4 }}
                      >
                        <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" }}>{plan.label}</Text>
                        <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" }}>₹{plan.price.toLocaleString()}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={{
                        padding: 14, alignItems: "center", gap: 4,
                        backgroundColor: colors.card,
                        borderWidth: 1.5,
                        borderColor: colors.border,
                        borderRadius: 12,
                      }}>
                        <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground }}>{plan.label}</Text>
                        <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>₹{plan.price.toLocaleString()}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>or custom</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            </View>

            <Input
              label="Custom Amount (₹)"
              value={customAmount}
              onChangeText={v => { setCustomAmount(v); setSelectedPlan(null); }}
              placeholder="Enter custom amount"
              keyboardType="numeric"
              error={errors.amount}
            />
          </View>

          {/* Discount */}
          <View style={{ gap: 8 }}>
            <Input
              label="Discount (₹)"
              value={discount}
              onChangeText={setDiscount}
              placeholder="0"
              keyboardType="numeric"
              error={errors.discount}
            />

            {/* Live calculation */}
            {baseAmount > 0 && (
              <View style={{
                backgroundColor: colors.primary + "12",
                borderRadius: 12,
                padding: 16,
                gap: 8,
                borderWidth: 1,
                borderColor: colors.primary + "25",
              }}>
                <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 4 }}>Payment Summary</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    {selectedPlan ? `${selectedPlan.label} Plan` : "Custom Amount"}
                  </Text>
                  <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>₹{baseAmount.toLocaleString()}</Text>
                </View>
                {discountAmt > 0 && (
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.success }}>Discount</Text>
                    <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.success }}>- ₹{discountAmt.toLocaleString()}</Text>
                  </View>
                )}
                <View style={{ height: 1, backgroundColor: colors.border }} />
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground }}>Final Amount</Text>
                  <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: colors.primary }}>₹{finalAmount.toLocaleString()}</Text>
                </View>
              </View>
            )}
          </View>

          <Input
            label="Due Date *"
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            error={errors.dueDate}
            keyboardType="numbers-and-punctuation"
          />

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
                  {p.planMonths && (
                    <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.primary }}>
                      {PLANS.find(pl => pl.months === p.planMonths)?.label ?? `${p.planMonths}M Plan`}
                    </Text>
                  )}
                  <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    Due: {new Date(p.dueDate).toLocaleDateString()}
                  </Text>
                  {p.paidDate && (
                    <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: colors.success }}>
                      Paid: {new Date(p.paidDate).toLocaleDateString()}
                    </Text>
                  )}
                  {p.discount > 0 && (
                    <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.success }}>
                      Discount: ₹{p.discount.toLocaleString()}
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
