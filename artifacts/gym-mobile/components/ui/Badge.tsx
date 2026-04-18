import React from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface BadgeProps {
  label: string;
  variant?: "success" | "destructive" | "warning" | "default" | "primary";
}

export function Badge({ label, variant = "default" }: BadgeProps) {
  const colors = useColors();

  const getColors = () => {
    switch (variant) {
      case "success": return { bg: "#DCFCE7", text: "#16A34A" };
      case "destructive": return { bg: "#FEE2E2", text: "#DC2626" };
      case "warning": return { bg: "#FEF3C7", text: "#D97706" };
      case "primary": return { bg: colors.accent, text: colors.primary };
      default: return { bg: colors.secondary, text: colors.secondaryForeground };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100 }}>
      <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: text }}>{label}</Text>
    </View>
  );
}
