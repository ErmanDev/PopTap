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

const BGM_VOLUME = 1;

export type BgmControl = {
  duckForGameOver: () => Promise<void>;
  unduckAfterGameOver: () => Promise<void>;
};

const BgmControlContext = createContext<BgmControl | null>(null);

const bgmSource = require("../assets/audio/mp3/background.mp3");

export function BackgroundMusicProvider({ children }: { children: ReactNode }) {
  const { audioMuted } = useAudioSettings();
  const audioMutedRef = useRef(audioMuted);

  // `useAudioPlayer` returns a persistent player instance as long as this provider stays mounted.
  const bgmPlayer = useAudioPlayer(bgmSource);
  const status = useAudioPlayerStatus(bgmPlayer);

  useEffect(() => {
    audioMutedRef.current = audioMuted;
  }, [audioMuted]);

  useEffect(() => {
    void (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: "duckOthers",
          shouldPlayInBackground: false,
        });
      } catch {
        /* ignore */
      }
    })();
  }, []);

  // Loop + start playback once.
  useEffect(() => {
    bgmPlayer.loop = true;
    bgmPlayer.volume = audioMuted ? 0 : BGM_VOLUME;
    try {
      if (!status.playing) bgmPlayer.play();
    } catch {
      /* ignore */
    }
  }, [audioMuted, bgmPlayer, status.playing]);

  // Keep volume in sync with global mute toggle.
  useEffect(() => {
    bgmPlayer.volume = audioMuted ? 0 : BGM_VOLUME;
    try {
      if (!status.playing && !audioMuted) bgmPlayer.play();
    } catch {
      /* ignore */
    }
  }, [audioMuted, bgmPlayer, status.playing]);

  const duckForGameOver = useCallback(async () => {
    if (audioMutedRef.current) return;
    bgmPlayer.volume = 0;
  }, [bgmPlayer]);

  const unduckAfterGameOver = useCallback(async () => {
    if (audioMutedRef.current) return;
    bgmPlayer.volume = BGM_VOLUME;
  }, [bgmPlayer]);

  const value = useMemo(
    () => ({ duckForGameOver, unduckAfterGameOver }),
    [duckForGameOver, unduckAfterGameOver],
  );

  return (
    <BgmControlContext.Provider value={value}>
      {children}
    </BgmControlContext.Provider>
  );
}

export function useBgmControl(): BgmControl | null {
  return useContext(BgmControlContext);
}
