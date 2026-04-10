import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { ThemePalette } from "../constants/theme";
import { useBgmControl } from "../context/BackgroundMusicContext";
import { useTheme } from "../context/ThemeContext";
import {
  normalizePlayerNameInput,
  sanitizePlayerName,
} from "../utils/leaderboardStorage";

type Props = {
  playerName: string;
  onChangePlayerName: (name: string) => void;
  highScore: number;
  onStart: () => void;
  onOpenLeaderboard: () => void;
};

function createStartStyles(t: ThemePalette) {
  return StyleSheet.create({
    flex: {
      flex: 1,
      width: "100%",
    },
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "stretch",
      paddingHorizontal: 28,
    },
    title: {
      fontSize: 44,
      fontWeight: "800",
      color: t.text,
      letterSpacing: 1,
      marginBottom: 12,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 14,
      color: t.textMuted,
      textAlign: "center",
      lineHeight: 24,
      marginBottom: 28,
    },
    nameHeading: {
      fontSize: 22,
      fontWeight: "800",
      color: t.text,
      textAlign: "center",
      marginBottom: 8,
    },
    nameSub: {
      fontSize: 14,
      color: t.textMuted,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 24,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: t.textMuted,
      marginBottom: 8,
    },
    input: {
      backgroundColor: t.surface,
      borderWidth: 2,
      borderColor: t.surfaceBorder,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 17,
      color: t.text,
    },
    inputError: {
      borderColor: t.danger,
    },
    errorText: {
      fontSize: 13,
      color: t.danger,
      marginTop: 8,
      marginBottom: 8,
    },
    highScore: {
      fontSize: 15,
      color: t.accent,
      marginBottom: 24,
      fontWeight: "600",
      textAlign: "center",
    },
    button: {
      backgroundColor: t.accent,
      paddingVertical: 16,
      paddingHorizontal: 40,
      borderRadius: 14,
      minWidth: 200,
      alignItems: "center",
      alignSelf: "center",
      marginTop: 12,
    },
    buttonPressed: {
      opacity: 0.88,
      transform: [{ scale: 0.98 }],
    },
    buttonLabel: {
      color: t.onAccent,
      fontSize: 18,
      fontWeight: "700",
    },
    secondary: {
      marginTop: 16,
      paddingVertical: 14,
      alignItems: "center",
      alignSelf: "center",
      minWidth: 200,
    },
    secondaryPressed: {
      opacity: 0.85,
    },
    secondaryLabel: {
      color: t.textMuted,
      fontSize: 16,
      fontWeight: "600",
    },
    backButton: {
      position: "absolute",
      left: 16,
      top: 16,
      zIndex: 10,
      padding: 8,
    },
    backButtonPressed: {
      opacity: 0.5,
    },
  });
}

function BackIcon({
  width = 28,
  height = 28,
  color,
}: {
  width?: number;
  height?: number;
  color: string;
}) {
  return (
    <View
      style={{
        width,
        height,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: width * 0.4,
          height: width * 0.4,
          borderLeftWidth: 3,
          borderBottomWidth: 3,
          borderColor: color,
          transform: [{ rotate: "45deg" }],
          marginLeft: 4,
        }}
      />
    </View>
  );
}

export function StartScreen({
  playerName,
  onChangePlayerName,
  highScore,
  onStart,
  onOpenLeaderboard,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStartStyles(theme), [theme]);
  const bgm = useBgmControl();
  const [step, setStep] = useState<"menu" | "name">("menu");
  const [touched, setTouched] = useState(false);

  const primeAudio = () => bgm?.resumeAfterUserGesture();

  const trimmed = useMemo(() => sanitizePlayerName(playerName), [playerName]);
  const canStart = trimmed.length > 0;
  const showError = touched && !canStart;

  const goToNameStep = () => {
    primeAudio();
    setStep("name");
    setTouched(false);
  };

  const goBackToMenu = () => {
    primeAudio();
    setStep("menu");
    setTouched(false);
  };

  const tryStart = () => {
    primeAudio();
    setTouched(true);
    if (canStart) onStart();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.title}>PopTap</Text>
        <Text style={styles.subtitle}>
          Tap the circles before they vanish. Miss one, lose a life.
        </Text>

        {step === "menu" ? (
          <>
            {highScore > 0 ? (
              <Text style={styles.highScore}>Personal best: {highScore}</Text>
            ) : null}

            <Pressable
              onPress={goToNameStep}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.buttonLabel}>Start Game</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                primeAudio();
                onOpenLeaderboard();
              }}
              style={({ pressed }) => [
                styles.secondary,
                pressed && styles.secondaryPressed,
              ]}
            >
              <Text style={styles.secondaryLabel}>Leaderboard</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.nameHeading}>Enter your name</Text>
           

            <Text style={styles.label}>Display name</Text>
            <TextInput
              value={playerName}
              onChangeText={(t) =>
                onChangePlayerName(normalizePlayerNameInput(t))
              }
              onBlur={() => setTouched(true)}
              placeholder="Your name"
              placeholderTextColor={theme.textSubtle}
              maxLength={20}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={tryStart}
              style={[styles.input, showError && styles.inputError]}
            />
            {showError ? (
              <Text style={styles.errorText}>
                Please enter a name to continue.
              </Text>
            ) : null}

            <Pressable
              onPress={tryStart}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.buttonLabel}>Play</Text>
            </Pressable>

            <Pressable
              onPress={goBackToMenu}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.backButtonPressed,
              ]}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <BackIcon width={28} height={28} color={theme.text} />
            </Pressable>
       
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
