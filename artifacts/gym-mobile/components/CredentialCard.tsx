import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface CredentialCardProps {
  name: string;
  identifier: string;
  password: string;
  role: string;
  roleColor?: string;
}

export function CredentialCard({ name, identifier, password, role, roleColor }: CredentialCardProps) {
  const colors = useColors();
  const color = roleColor ?? colors.primary;

  return (
    <View
      style={{
        backgroundColor: color + "12",
        borderRadius: colors.radius,
        borderWidth: 1.5,
        borderColor: color + "30",
        padding: 16,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="user" size={18} color="#fff" />
        </View>
        <View>
          <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>{name}</Text>
          <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color, textTransform: "uppercase", letterSpacing: 0.5 }}>{role}</Text>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Feather name="mail" size={14} color={colors.mutedForeground} />
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.foreground }}>{identifier}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Feather name="lock" size={14} color={colors.mutedForeground} />
          <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground, letterSpacing: 1 }}>{password}</Text>
        </View>
      </View>
    </View>
  );
}
