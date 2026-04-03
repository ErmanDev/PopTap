import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AudioSettingsButton } from "../components/AudioSettingsButton";
import { useTheme } from "../context/ThemeContext";
import { GameOverScreen } from "../components/GameOverScreen";
import { GameScreen } from "../components/GameScreen";
import { LeaderboardScreen } from "../components/LeaderboardScreen";
import { StartScreen } from "../components/StartScreen";
import {
  appendLeaderboardEntry,
  loadLeaderboard,
  sanitizePlayerName,
  type LeaderboardEntry,
} from "../utils/leaderboardStorage";

const HIGH_SCORE_KEY = "poptap_highscore";
const LAST_NAME_KEY = "poptap_last_name";

type Phase = "start" | "playing" | "gameover";
type StartMode = "home" | "leaderboard";

export default function Index() {
  const { theme } = useTheme();
  const [phase, setPhase] = useState<Phase>("start");
  const [startMode, setStartMode] = useState<StartMode>("home");
  const [sessionId, setSessionId] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [lastRunPlayerName, setLastRunPlayerName] = useState("");
  const [menuPlayerName, setMenuPlayerName] = useState("");
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [storageReady, setStorageReady] = useState(false);

  const playerNameRef = useRef("");

  useEffect(() => {
    (async () => {
      try {
        const [rawHigh, rawName] = await Promise.all([
          AsyncStorage.getItem(HIGH_SCORE_KEY),
          AsyncStorage.getItem(LAST_NAME_KEY),
        ]);
        if (rawHigh != null) {
          const n = parseInt(rawHigh, 10);
          if (!Number.isNaN(n) && n >= 0) setHighScore(n);
        }
        if (rawName != null && rawName.length > 0) {
          setMenuPlayerName(rawName);
        }
      } finally {
        setStorageReady(true);
      }
    })();
  }, []);

  const startGame = useCallback(() => {
    const name = sanitizePlayerName(menuPlayerName);
    if (!name) return;
    playerNameRef.current = name;
    AsyncStorage.setItem(LAST_NAME_KEY, name).catch(() => {});
    setSessionId((k) => k + 1);
    setStartMode("home");
    setPhase("playing");
  }, [menuPlayerName]);

  const onGameOver = useCallback((finalScore: number) => {
    const name = playerNameRef.current || "Player";
    setLastRunPlayerName(name);
    setLastScore(finalScore);
    setHighScore((prev) => {
      const next = Math.max(prev, finalScore);
      if (next !== prev) {
        AsyncStorage.setItem(HIGH_SCORE_KEY, String(next)).catch(() => {});
      }
      return next;
    });
    void appendLeaderboardEntry({ name, score: finalScore, at: Date.now() }).catch(() => {});
    setPhase("gameover");
  }, []);

  const goMenu = useCallback(() => setPhase("start"), []);

  const openLeaderboard = useCallback(async () => {
    const list = await loadLeaderboard();
    setLeaderboardEntries(list);
    setStartMode("leaderboard");
  }, []);

  const closeLeaderboard = useCallback(() => setStartMode("home"), []);

  if (!storageReady) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView
          style={[styles.root, styles.centered, { backgroundColor: theme.bg }]}
          edges={["top", "left", "right"]}
        >
          <AudioSettingsButton />
          <ActivityIndicator size="large" color={theme.accent} />
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]} edges={["top", "left", "right"]}>
        <AudioSettingsButton />
        {phase === "start" && startMode === "home" ? (
          <StartScreen
            playerName={menuPlayerName}
            onChangePlayerName={setMenuPlayerName}
            highScore={highScore}
            onStart={startGame}
            onOpenLeaderboard={openLeaderboard}
          />
        ) : null}
        {phase === "start" && startMode === "leaderboard" ? (
          <LeaderboardScreen entries={leaderboardEntries} onBack={closeLeaderboard} />
        ) : null}
        {phase === "playing" ? <GameScreen key={sessionId} onGameOver={onGameOver} /> : null}
        {phase === "gameover" ? (
          <GameOverScreen
            score={lastScore}
            highScore={highScore}
            playerName={lastRunPlayerName}
            onPlayAgain={startGame}
            onMenu={goMenu}
          />
        ) : null}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: "relative",
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
});
