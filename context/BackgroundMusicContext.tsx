import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ensureAudioSession } from "../utils/ensureAudioSession";
import { useAudioSettings } from "./AudioSettingsContext";

const BGM_VOLUME = 1;

export type BgmControl = {
  duckForGameOver: () => Promise<void>;
  unduckAfterGameOver: () => Promise<void>;
  /** Call after a user gesture (tap) so BGM can start when autoplay is blocked (web). */
  resumeAfterUserGesture: () => void;
};

const BgmControlContext = createContext<BgmControl | null>(null);

const bgmSource = require("../assets/audio/mp3/background.mp3");

export function BackgroundMusicProvider({ children }: { children: ReactNode }) {
  const { audioMuted, audioVolume } = useAudioSettings();
  const audioMutedRef = useRef(audioMuted);
  const audioVolumeRef = useRef(audioVolume);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    void ensureAudioSession().then(() => setSessionReady(true));
  }, []);

  const bgmPlayer = useAudioPlayer(bgmSource, {
    keepAudioSessionActive: true,
    downloadFirst: true,
  });
  const status = useAudioPlayerStatus(bgmPlayer);

  useEffect(() => {
    audioMutedRef.current = audioMuted;
  }, [audioMuted]);

  useEffect(() => {
    audioVolumeRef.current = audioVolume;
  }, [audioVolume]);

  const normalBgmVolume = audioMuted ? 0 : BGM_VOLUME * audioVolume;

  useEffect(() => {
    bgmPlayer.loop = true;
    bgmPlayer.volume = normalBgmVolume;
  }, [normalBgmVolume, bgmPlayer]);

  // Start looping BGM once the session is configured. Do not require `isLoaded`:
  // status can lag behind the native player on some devices, which would mute forever.
  useEffect(() => {
    if (!sessionReady) return;
    try {
      if (!status.playing) bgmPlayer.play();
    } catch {
      /* ignore */
    }
  }, [sessionReady, status.playing, bgmPlayer, normalBgmVolume]);

  const duckForGameOver = useCallback(async () => {
    if (audioMutedRef.current) return;
    bgmPlayer.volume = 0;
  }, [bgmPlayer]);

  const unduckAfterGameOver = useCallback(async () => {
    if (audioMutedRef.current) return;
    bgmPlayer.volume = BGM_VOLUME * audioVolumeRef.current;
  }, [bgmPlayer]);

  const resumeAfterUserGesture = useCallback(() => {
    void ensureAudioSession().then(() => {
      bgmPlayer.loop = true;
      const vol = audioMutedRef.current ? 0 : BGM_VOLUME * audioVolumeRef.current;
      bgmPlayer.volume = vol;
      try {
        bgmPlayer.play();
      } catch {
        /* ignore */
      }
    });
  }, [bgmPlayer]);

  const value = useMemo(
    () => ({ duckForGameOver, unduckAfterGameOver, resumeAfterUserGesture }),
    [duckForGameOver, unduckAfterGameOver, resumeAfterUserGesture],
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
