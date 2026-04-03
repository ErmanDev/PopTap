import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useAudioSettings } from "./AudioSettingsContext";
import { useBgmControl } from "./BackgroundMusicContext";

type GameSfx = {
  playTap: () => void;
  playGameOver: () => void;
};

const GameSfxContext = createContext<GameSfx | null>(null);

/**
 * Loads SFX once for the whole app so sounds are not unloaded when GameScreen unmounts.
 * Game over plays from GameOverScreen after mount — avoids cutoff from cleanup races.
 */
export function GameSfxProvider({ children }: { children: ReactNode }) {
  const { audioMuted } = useAudioSettings();
  const bgm = useBgmControl();
  const tapSource = require("../assets/audio/wav/tap.wav");
  const overSource = require("../assets/audio/wav/gameover.wav");

  const tapPlayer = useAudioPlayer(tapSource);
  const gameOverPlayer = useAudioPlayer(overSource);
  const gameOverStatus = useAudioPlayerStatus(gameOverPlayer);

  const pendingUnduckRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Ensure SFX volumes are set once.
    tapPlayer.volume = 0.6;
    gameOverPlayer.volume = 0.7;
  }, [tapPlayer, gameOverPlayer]);

  useEffect(() => {
    void (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: "mixWithOthers",
          shouldPlayInBackground: false,
        });
      } catch {
        /* ignore */
      }
    })();
  }, []);

  useEffect(() => {
    if (!pendingUnduckRef.current) return;
    if (gameOverStatus.didJustFinish) {
      pendingUnduckRef.current = false;
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
      void bgm?.unduckAfterGameOver();
    }
  }, [bgm, gameOverStatus.didJustFinish]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    };
  }, []);

  const playTap = useCallback(() => {
    if (audioMuted) return;
    try {
      // `replace + play` reliably restarts short WAVs without relying on `seekTo()`.
      tapPlayer.replace(tapSource);
      tapPlayer.play();
    } catch {
      /* ignore */
    }
  }, [audioMuted, tapPlayer]);

  const playGameOver = useCallback(() => {
    if (audioMuted) return;
    pendingUnduckRef.current = true;

    void bgm?.duckForGameOver();

    try {
      gameOverPlayer.replace(overSource);
      gameOverPlayer.play();
    } catch {
      // If it fails to play for some reason, unduck promptly.
      pendingUnduckRef.current = false;
      void bgm?.unduckAfterGameOver();
      return;
    }

    // Fallback unduck if `didJustFinish` isn't emitted for any reason.
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = setTimeout(() => {
      if (!pendingUnduckRef.current) return;
      pendingUnduckRef.current = false;
      void bgm?.unduckAfterGameOver();
    }, 900);
  }, [audioMuted, bgm, gameOverPlayer, overSource]);

  const value = useMemo(() => ({ playTap, playGameOver }), [playTap, playGameOver]);

  return <GameSfxContext.Provider value={value}>{children}</GameSfxContext.Provider>;
}

export function useGameSfx() {
  const ctx = useContext(GameSfxContext);
  if (!ctx) {
    throw new Error("useGameSfx must be used within GameSfxProvider");
  }
  return ctx;
}
