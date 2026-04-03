import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { LeaderboardEntry } from "../utils/leaderboardStorage";

type Props = {
  entries: LeaderboardEntry[];
  onBack: () => void;
};

export function LeaderboardScreen({ entries, onBack }: Props) {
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

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 4,
  },
  hint: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 16,
  },
  list: {
    paddingBottom: 16,
    flexGrow: 1,
  },
  empty: {
    color: "#94a3b8",
    fontSize: 15,
    textAlign: "center",
    marginTop: 40,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e293b",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#334155",
  },
  rank: {
    width: 28,
    fontSize: 16,
    fontWeight: "800",
    color: "#38bdf8",
  },
  name: {
    flex: 1,
    marginRight: 8,
    fontSize: 16,
    fontWeight: "700",
    color: "#f8fafc",
  },
  score: {
    fontSize: 18,
    fontWeight: "800",
    color: "#f8fafc",
    minWidth: 40,
    textAlign: "right",
  },
  back: {
    marginTop: 8,
    marginBottom: 12,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#334155",
    alignItems: "center",
  },
  backPressed: {
    opacity: 0.9,
  },
  backLabel: {
    color: "#e2e8f0",
    fontSize: 16,
    fontWeight: "700",
  },
});
