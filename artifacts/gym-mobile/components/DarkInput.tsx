import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const INPUT_BG = "#1C2128";
const BORDER = "#30363D";
const TEXT = "#F0F6FF";
const MUTED = "#8B949E";

interface DarkInputProps extends TextInputProps {
  label: string;
  error?: string;
  accentColor: string;
  showToggle?: boolean;
  onToggle?: () => void;
}

export function DarkInput({
  label,
  error,
  accentColor,
  showToggle,
  onToggle,
  secureTextEntry,
  style,
  ...props
}: DarkInputProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: MUTED }}>{label}</Text>
      <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: INPUT_BG,
            borderRadius: 10,
            borderWidth: 1.5,
            borderColor: focused
              ? accentColor + "90"
              : error
              ? "#EF4444"
              : BORDER,
            paddingHorizontal: 14,
            minHeight: 52,
          }}
        >
          <TextInput
            ref={inputRef}
            style={[
              {
                flex: 1,
                paddingVertical: 14,
                fontSize: 15,
                fontFamily: "Inter_400Regular",
                color: TEXT,
                outlineStyle: "none",
              } as any,
              style,
            ]}
            placeholderTextColor={MUTED}
            secureTextEntry={secureTextEntry}
            autoCapitalize="none"
            autoCorrect={false}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
          {showToggle && (
            <TouchableWithoutFeedback onPress={onToggle} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <View style={{ padding: 4 }}>
                <Feather
                  name={secureTextEntry ? "eye" : "eye-off"}
                  size={18}
                  color={MUTED}
                />
              </View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableWithoutFeedback>
      {error ? (
        <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: "#EF4444" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
