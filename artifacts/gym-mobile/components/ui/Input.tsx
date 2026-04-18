import React from "react";
import { Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, containerStyle, style, ...props }: InputProps) {
  const colors = useColors();

  return (
    <View style={[{ gap: 4 }, containerStyle]}>
      {label ? (
        <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
          {label}
        </Text>
      ) : null}
      <TextInput
        style={[
          {
            borderWidth: 1.5,
            borderColor: error ? colors.destructive : colors.input,
            borderRadius: colors.radius,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 15,
            fontFamily: "Inter_400Regular",
            color: colors.foreground,
            backgroundColor: colors.card,
          },
          style,
        ]}
        placeholderTextColor={colors.mutedForeground}
        {...props}
      />
      {error ? (
        <Text style={{ fontSize: 12, color: colors.destructive, fontFamily: "Inter_400Regular" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
