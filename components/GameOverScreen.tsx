import { useEffect, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ThemePalette } from "../constants/theme";
import { useGameSfx } from "../context/GameSfxContext";
import { useTheme } from "../context/ThemeContext";

type Props = {
  score: number;
  highScore: number;
  playerName: string;
  onPlayAgain: () => void;
  onMenu: () => void;
};

function createGameOverStyles(t: ThemePalette) {
  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 28,
    },
    title: {
      fontSize: 36,
      fontWeight: "800",
      color: t.danger,
      marginBottom: 24,
    },
    scoreLabel: {
      fontSize: 15,
      color: t.textMuted,
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    scoreValue: {
      fontSize: 56,
      fontWeight: "800",
      color: t.text,
      marginVertical: 8,
    },
    leaderboardNote: {
      fontSize: 14,
      color: t.textMuted,
      textAlign: "center",
      marginBottom: 8,
      paddingHorizontal: 12,
    },
    best: {
      fontSize: 16,
      color: t.accent,
      marginBottom: 36,
      fontWeight: "600",
    },
    primary: {
      backgroundColor: t.accent,
      paddingVertical: 16,
      paddingHorizontal: 40,
      borderRadius: 14,
      minWidth: 220,
      alignItems: "center",
      marginBottom: 12,
    },
    secondary: {
      paddingVertical: 14,
      paddingHorizontal: 32,
      borderRadius: 14,
      minWidth: 220,
      alignItems: "center",
    },
    pressed: {
      opacity: 0.88,
      transform: [{ scale: 0.98 }],
    },
    primaryLabel: {
      color: t.onAccent,
      fontSize: 17,
      fontWeight: "700",
    },
    secondaryLabel: {
      color: t.textMuted,
      fontSize: 16,
      fontWeight: "600",
    },
  });
}

export function GameOverScreen({
  score,
  highScore,
  playerName,
  onPlayAgain,
  onMenu,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createGameOverStyles(theme), [theme]);
  const { playGameOver } = useGameSfx();

  useEffect(() => {
    void playGameOver();
  }, [playGameOver]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Game Over</Text>
      <Text style={styles.scoreLabel}>Your score</Text>
      <Text style={styles.scoreValue}>{score}</Text>
      <Text style={styles.leaderboardNote}>
        Leaderboard: {playerName} · {score} pts
      </Text>
      <Text style={styles.best}>
        Personal best: {highScore}
        {score >= highScore && score > 0 ? "  ·  New record!" : ""}
      </Text>
      <Pressable
        onPress={onPlayAgain}
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
      >
        <Text style={styles.primaryLabel}>Play Again</Text>
      </Pressable>
      <Pressable
        onPress={onMenu}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
      >
        <Text style={styles.secondaryLabel}>Main Menu</Text>
      </Pressable>
    </View>
  );
}
