import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  iconColor?: string;
  subtitle?: string;
}

export function StatCard({ label, value, icon, iconColor, subtitle }: StatCardProps) {
  const colors = useColors();
  const color = iconColor ?? colors.primary;

  return (
    <Card elevated style={{ flex: 1 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
            {label}
          </Text>
          <Text style={{ fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground }}>
            {value}
          </Text>
          {subtitle ? (
            <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: `${color}18`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name={icon} size={20} color={color} />
        </View>
      </View>
    </Card>
  );
}
