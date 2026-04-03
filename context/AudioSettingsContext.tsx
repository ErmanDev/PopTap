import AsyncStorage from "@react-native-async-storage/async-storage";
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

const STORAGE_KEY_MUTED = "poptap_audio_muted";
const STORAGE_KEY_VOLUME = "poptap_audio_volume";

function clampVolume(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(1, Math.max(0, n));
}

type AudioSettingsValue = {
  /** When true, SFX and background music are off. */
  audioMuted: boolean;
  toggleAudio: () => void;
  /** Master volume 0–1 when not muted. */
  audioVolume: number;
  setAudioVolume: (v: number) => void;
};

const AudioSettingsContext = createContext<AudioSettingsValue | null>(null);

export function AudioSettingsProvider({ children }: { children: ReactNode }) {
  const [audioMuted, setAudioMuted] = useState(false);
  const [audioVolume, setAudioVolumeState] = useState(1);
  const volumePersistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [mutedRaw, volRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_MUTED),
          AsyncStorage.getItem(STORAGE_KEY_VOLUME),
        ]);
        if (mutedRaw === "1") setAudioMuted(true);
        if (volRaw != null) {
          const parsed = parseFloat(volRaw);
          if (!Number.isNaN(parsed)) setAudioVolumeState(clampVolume(parsed));
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);

  useEffect(() => {
    return () => {
      if (volumePersistTimerRef.current) clearTimeout(volumePersistTimerRef.current);
    };
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioMuted((m) => {
      const next = !m;
      AsyncStorage.setItem(STORAGE_KEY_MUTED, next ? "1" : "0").catch(() => {});
      return next;
    });
  }, []);

  const setAudioVolume = useCallback((v: number) => {
    const next = clampVolume(v);
    setAudioVolumeState(next);
    if (volumePersistTimerRef.current) clearTimeout(volumePersistTimerRef.current);
    volumePersistTimerRef.current = setTimeout(() => {
      volumePersistTimerRef.current = null;
      AsyncStorage.setItem(STORAGE_KEY_VOLUME, String(next)).catch(() => {});
    }, 320);
  }, []);

  const value = useMemo(
    () => ({ audioMuted, toggleAudio, audioVolume, setAudioVolume }),
    [audioMuted, toggleAudio, audioVolume, setAudioVolume],
  );

  return (
    <AudioSettingsContext.Provider value={value}>{children}</AudioSettingsContext.Provider>
  );
}

export function useAudioSettings() {
  const ctx = useContext(AudioSettingsContext);
  if (!ctx) {
    throw new Error("useAudioSettings must be used within AudioSettingsProvider");
  }
  return ctx;
}
