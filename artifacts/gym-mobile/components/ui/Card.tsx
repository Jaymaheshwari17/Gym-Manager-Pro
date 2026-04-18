import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { useColors } from "@/hooks/useColors";

interface CardProps extends ViewProps {
  elevated?: boolean;
  padding?: number;
}

export function Card({ elevated = false, padding = 16, style, children, ...props }: CardProps) {
  const colors = useColors();

  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          padding,
          borderWidth: 1,
          borderColor: colors.border,
          ...(elevated
            ? {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 3,
              }
            : {}),
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
