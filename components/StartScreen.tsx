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

export function StartScreen({
  playerName,
  onChangePlayerName,
  highScore,
  onStart,
  onOpenLeaderboard,
}: Props) {
  const [step, setStep] = useState<"menu" | "name">("menu");
  const [touched, setTouched] = useState(false);

  const trimmed = useMemo(() => sanitizePlayerName(playerName), [playerName]);
  const canStart = trimmed.length > 0;
  const showError = touched && !canStart;

  const goToNameStep = () => {
    setStep("name");
    setTouched(false);
  };

  const goBackToMenu = () => {
    setStep("menu");
    setTouched(false);
  };

  const tryStart = () => {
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
              onPress={onOpenLeaderboard}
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
            <Text style={styles.nameSub}>
              This will appear on the leaderboard (saved on this device only).
            </Text>

            <Text style={styles.label}>Display name</Text>
            <TextInput
              value={playerName}
              onChangeText={(t) =>
                onChangePlayerName(normalizePlayerNameInput(t))
              }
              onBlur={() => setTouched(true)}
              placeholder="Your name"
              placeholderTextColor="#64748b"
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
                styles.secondary,
                pressed && styles.secondaryPressed,
              ]}
            >
              <Text style={styles.secondaryLabel}>Back</Text>
            </Pressable>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
    color: "#f8fafc",
    letterSpacing: 1,
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
  },
  nameHeading: {
    fontSize: 22,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 8,
  },
  nameSub: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#cbd5e1",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1e293b",
    borderWidth: 2,
    borderColor: "#334155",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: "#f8fafc",
  },
  inputError: {
    borderColor: "#f87171",
  },
  errorText: {
    fontSize: 13,
    color: "#f87171",
    marginTop: 8,
    marginBottom: 8,
  },
  highScore: {
    fontSize: 15,
    color: "#38bdf8",
    marginBottom: 24,
    fontWeight: "600",
    textAlign: "center",
  },
  button: {
    backgroundColor: "#38bdf8",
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
    color: "#0f172a",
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
    color: "#94a3b8",
    fontSize: 16,
    fontWeight: "600",
  },
});
