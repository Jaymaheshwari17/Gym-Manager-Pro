import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "destructive" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const colors = useColors();

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      borderRadius: colors.radius,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      opacity: disabled || loading ? 0.6 : 1,
    };
    if (fullWidth) base.width = "100%";

    const sizeStyles: Record<string, ViewStyle> = {
      sm: { paddingHorizontal: 12, paddingVertical: 8 },
      md: { paddingHorizontal: 16, paddingVertical: 12 },
      lg: { paddingHorizontal: 24, paddingVertical: 16 },
    };

    const variantStyles: Record<string, ViewStyle> = {
      primary: { backgroundColor: colors.primary },
      secondary: { backgroundColor: colors.secondary },
      outline: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.border },
      destructive: { backgroundColor: colors.destructive },
      ghost: { backgroundColor: "transparent" },
    };

    return { ...base, ...sizeStyles[size], ...variantStyles[variant] };
  };

  const getTextColor = () => {
    if (variant === "primary") return colors.primaryForeground;
    if (variant === "destructive") return colors.destructiveForeground;
    if (variant === "secondary") return colors.secondaryForeground;
    return colors.foreground;
  };

  const fontSize = size === "sm" ? 13 : size === "lg" ? 16 : 15;

  return (
    <TouchableOpacity
      style={[getContainerStyle(), style as ViewStyle]}
      disabled={disabled || loading}
      activeOpacity={0.75}
      {...props}
    >
      {loading && <ActivityIndicator size="small" color={getTextColor()} />}
      <Text style={{ color: getTextColor(), fontSize, fontFamily: "Inter_600SemiBold" }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}
