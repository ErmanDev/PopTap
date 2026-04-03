import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAudioSettings } from "../context/AudioSettingsContext";

export function AudioToggleButton() {
  const insets = useSafeAreaInsets();
  const { audioMuted, toggleAudio } = useAudioSettings();

  return (
    <Pressable
      onPress={toggleAudio}
      accessibilityRole="button"
      accessibilityLabel={audioMuted ? "Unmute sound and music" : "Mute sound and music"}
      style={({ pressed }) => [
        styles.wrap,
        {
          bottom: 16 + Math.max(insets.bottom, 0),
        },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={audioMuted ? "volume-mute" : "volume-high"}
        size={24}
        color="#e2e8f0"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    zIndex: 200,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(30, 41, 59, 0.92)",
    borderWidth: 1,
    borderColor: "#475569",
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
