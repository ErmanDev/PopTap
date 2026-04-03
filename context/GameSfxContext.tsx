import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { ensureAudioSession } from "../utils/ensureAudioSession";
import { useAudioSettings } from "./AudioSettingsContext";
import { useBgmControl } from "./BackgroundMusicContext";

type GameSfx = {
  playTap: () => void;
  playGameOver: () => void;
};

const GameSfxContext = createContext<GameSfx | null>(null);

const TAP_BASE = 0.6;
const GAME_OVER_BASE = 0.7;

export function GameSfxProvider({ children }: { children: ReactNode }) {
  const { audioMuted, audioVolume } = useAudioSettings();
  const bgm = useBgmControl();
  const tapSource = require("../assets/audio/wav/tap.wav");
  const overSource = require("../assets/audio/wav/gameover.wav");

  const tapPlayer = useAudioPlayer(tapSource, { downloadFirst: true });
  const gameOverPlayer = useAudioPlayer(overSource, { downloadFirst: true });
  const gameOverStatus = useAudioPlayerStatus(gameOverPlayer);

  const pendingUnduckRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const v = audioMuted ? 0 : audioVolume;
    tapPlayer.volume = TAP_BASE * v;
    gameOverPlayer.volume = GAME_OVER_BASE * v;
  }, [audioMuted, audioVolume, tapPlayer, gameOverPlayer]);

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
    const v = TAP_BASE * audioVolume;
    void (async () => {
      await ensureAudioSession();
      try {
        tapPlayer.replace(tapSource);
        tapPlayer.volume = v;
        setTimeout(() => {
          try {
            tapPlayer.volume = v;
            tapPlayer.play();
          } catch {
            /* ignore */
          }
        }, 0);
      } catch {
        /* ignore */
      }
    })();
  }, [audioMuted, audioVolume, tapPlayer]);

  const playGameOver = useCallback(() => {
    if (audioMuted) return;
    pendingUnduckRef.current = true;

    void bgm?.duckForGameOver();

    const v = GAME_OVER_BASE * audioVolume;
    void (async () => {
      await ensureAudioSession();
      try {
        gameOverPlayer.replace(overSource);
        gameOverPlayer.volume = v;
        setTimeout(() => {
          try {
            gameOverPlayer.volume = v;
            gameOverPlayer.play();
          } catch {
            pendingUnduckRef.current = false;
            void bgm?.unduckAfterGameOver();
          }
        }, 0);
      } catch {
        pendingUnduckRef.current = false;
        void bgm?.unduckAfterGameOver();
        return;
      }

      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = setTimeout(() => {
        if (!pendingUnduckRef.current) return;
        pendingUnduckRef.current = false;
        fallbackTimerRef.current = null;
        void bgm?.unduckAfterGameOver();
      }, 900);
    })();
  }, [audioMuted, audioVolume, bgm, gameOverPlayer, overSource]);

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
