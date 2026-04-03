import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "poptap_audio_muted";

type AudioSettingsValue = {
  /** When true, SFX and background music are off. */
  audioMuted: boolean;
  toggleAudio: () => void;
};

const AudioSettingsContext = createContext<AudioSettingsValue | null>(null);

export function AudioSettingsProvider({ children }: { children: ReactNode }) {
  const [audioMuted, setAudioMuted] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.getItem(STORAGE_KEY);
        if (v === "1") setAudioMuted(true);
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioMuted((m) => {
      const next = !m;
      AsyncStorage.setItem(STORAGE_KEY, next ? "1" : "0").catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ audioMuted, toggleAudio }),
    [audioMuted, toggleAudio],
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
