import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface EmptyStateProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  const colors = useColors();
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 40, gap: 12 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.secondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={28} color={colors.mutedForeground} />
      </View>
      <View style={{ alignItems: "center", gap: 4 }}>
        <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>{title}</Text>
        {subtitle ? (
          <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingHorizontal: 32 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
