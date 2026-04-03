import { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { ThemePalette } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import type { LeaderboardEntry } from "../utils/leaderboardStorage";

type Props = {
  entries: LeaderboardEntry[];
  onBack: () => void;
};

function createLeaderboardStyles(t: ThemePalette) {
  return StyleSheet.create({
    wrap: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 8,
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: t.text,
      marginBottom: 4,
    },
    hint: {
      fontSize: 13,
      color: t.textSubtle,
      marginBottom: 16,
    },
    list: {
      paddingBottom: 16,
      flexGrow: 1,
    },
    empty: {
      color: t.textMuted,
      fontSize: 15,
      textAlign: "center",
      marginTop: 40,
      paddingHorizontal: 12,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: t.surface,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: t.surfaceBorder,
    },
    rank: {
      width: 28,
      fontSize: 16,
      fontWeight: "800",
      color: t.accent,
    },
    name: {
      flex: 1,
      marginRight: 8,
      fontSize: 16,
      fontWeight: "700",
      color: t.text,
    },
    score: {
      fontSize: 18,
      fontWeight: "800",
      color: t.text,
      minWidth: 40,
      textAlign: "right",
    },
    back: {
      marginTop: 8,
      marginBottom: 12,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: t.tertiaryBg,
      alignItems: "center",
    },
    backPressed: {
      opacity: 0.9,
    },
    backLabel: {
      color: t.tertiaryText,
      fontSize: 16,
      fontWeight: "700",
    },
  });
}

export function LeaderboardScreen({ entries, onBack }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createLeaderboardStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Leaderboard</Text>
      <Text style={styles.hint}>On this device · sorted by score</Text>

      <FlatList
        data={entries}
        keyExtractor={(item, index) => `${item.at}-${index}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No scores yet. Play a game to get on the board.
          </Text>
        }
        renderItem={({ item, index }) => (
          <View style={styles.row}>
            <Text style={styles.rank}>{index + 1}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.score}>{item.score} points</Text>
          </View>
        )}
      />

      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
      >
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>
    </View>
  );
}
