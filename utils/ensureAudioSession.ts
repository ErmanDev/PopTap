import { setAudioModeAsync, setIsAudioActiveAsync } from "expo-audio";

let sessionPromise: Promise<void> | null = null;

/**
 * Shared `expo-audio` session setup. Playback awaits this so `play()` does not
 * race `setAudioModeAsync`, and the session is explicitly activated on native.
 */
export function ensureAudioSession(): Promise<void> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: false,
          interruptionMode: "duckOthers",
          shouldPlayInBackground: false,
        });
        await setIsAudioActiveAsync(true);
      } catch {
        /* ignore */
      }
    })();
  }
  return sessionPromise;
}
