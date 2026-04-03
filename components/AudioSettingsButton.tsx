import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ThemePalette } from "../constants/theme";
import { useBgmControl } from "../context/BackgroundMusicContext";
import { useAudioSettings } from "../context/AudioSettingsContext";
import { useTheme } from "../context/ThemeContext";

function statusBarTopInset(insetsTop: number): number {
  if (insetsTop > 0) return insetsTop;
  if (Platform.OS === "android") return StatusBar.currentHeight ?? 0;
  return 0;
}

function createSettingsStyles(t: ThemePalette) {
  return StyleSheet.create({
    trigger: {
      position: "absolute",
      right: 16,
      zIndex: 200,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: t.triggerBg,
      borderWidth: 1,
      borderColor: t.triggerBorder,
      justifyContent: "center",
      alignItems: "center",
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.96 }],
    },
    modalRoot: {
      flex: 1,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: t.backdrop,
    },
    modalContent: {
      flex: 1,
      alignItems: "center",
    },
    sheet: {
      width: "86%",
      maxWidth: 340,
      maxHeight: "82%",
      paddingHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 16,
      backgroundColor: t.sheetBg,
      borderWidth: 1,
      borderColor: t.sheetBorder,
    },
    scroll: {
      flexGrow: 0,
    },
    title: {
      fontSize: 18,
      fontWeight: "600",
      color: t.text,
      marginBottom: 14,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: "700",
      color: t.textMuted,
      textTransform: "uppercase",
      letterSpacing: 1.2,
      marginBottom: 10,
      marginTop: 4,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    label: {
      fontSize: 15,
      color: t.textMuted,
    },
    valuePct: {
      fontSize: 15,
      fontWeight: "600",
      color: t.textSubtle,
      fontVariant: ["tabular-nums"],
    },
    slider: {
      width: "100%",
      height: 40,
      marginBottom: 16,
    },
    themeGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: 8,
    },
    themeChip: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 2,
      gap: 8,
    },
    themeChipLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: t.text,
    },
    themeSwatch: {
      width: 22,
      height: 22,
      borderRadius: 11,
    },
    muteRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: t.muteRowBg,
      borderWidth: 1,
      borderColor: t.muteRowBorder,
    },
    muteRowPressed: {
      opacity: 0.9,
    },
    muteLabel: {
      flex: 1,
      fontSize: 16,
      fontWeight: "600",
      color: t.text,
    },
    muteHint: {
      fontSize: 13,
      color: t.textMuted,
    },
  });
}

export function AudioSettingsButton() {
  const insets = useSafeAreaInsets();
  const { theme, themeId, setThemeId, presets } = useTheme();
  const { audioMuted, toggleAudio, audioVolume, setAudioVolume } = useAudioSettings();
  const bgm = useBgmControl();
  const [open, setOpen] = useState(false);

  const styles = useMemo(() => createSettingsStyles(theme), [theme]);

  const topInset = statusBarTopInset(insets.top);
  const triggerTop = Platform.OS === "ios" ? 8 : 8 + topInset;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Open settings"
        style={({ pressed }) => [
          styles.trigger,
          { top: triggerTop },
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="settings-outline" size={24} color={theme.text} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View
            pointerEvents="box-none"
            style={[styles.modalContent, { paddingTop: 48 + topInset }]}
          >
            <View style={styles.sheet}>
              <Text style={styles.title}>Settings</Text>
              <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} bounces={false}>
                <Text style={styles.sectionLabel}>Sound</Text>

                <View style={styles.row}>
                  <Text style={styles.label}>Volume</Text>
                  <Text style={styles.valuePct}>{Math.round(audioVolume * 100)}%</Text>
                </View>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={1}
                  step={0.05}
                  value={audioVolume}
                  onValueChange={setAudioVolume}
                  onSlidingComplete={() => bgm?.resumeAfterUserGesture()}
                  minimumTrackTintColor={theme.accent}
                  maximumTrackTintColor={theme.sliderMax}
                  thumbTintColor={theme.sliderThumb}
                />

                <Pressable
                  onPress={() => {
                    if (audioMuted) {
                      toggleAudio();
                      setTimeout(() => bgm?.resumeAfterUserGesture(), 0);
                    } else {
                      toggleAudio();
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={
                    audioMuted ? "Unmute sound and music" : "Mute sound and music"
                  }
                  style={({ pressed }) => [styles.muteRow, pressed && styles.muteRowPressed]}
                >
                  <Ionicons
                    name={audioMuted ? "volume-mute" : "volume-high"}
                    size={22}
                    color={theme.text}
                  />
                  <Text style={styles.muteLabel}>{audioMuted ? "Muted" : "Sound on"}</Text>
                  <Text style={styles.muteHint}>{audioMuted ? "Tap to unmute" : "Tap to mute"}</Text>
                </Pressable>

                <Text style={[styles.sectionLabel, { marginTop: 18 }]}>Theme</Text>
                <Text style={[styles.label, { marginBottom: 10, fontSize: 13 }]}>
                  Accent and background colors for menus and the playfield.
                </Text>
                <View style={styles.themeGrid}>
                  {presets.map((p) => {
                    const selected = p.id === themeId;
                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => setThemeId(p.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`Theme ${p.label}`}
                        style={({ pressed }) => [
                          styles.themeChip,
                          {
                            borderColor: selected ? p.accent : p.themeChipBorder,
                            backgroundColor: selected ? p.muteRowBg : "transparent",
                            opacity: pressed ? 0.88 : 1,
                          },
                        ]}
                      >
                        <View style={[styles.themeSwatch, { backgroundColor: p.accent }]} />
                        <Text style={styles.themeChipLabel}>{p.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
