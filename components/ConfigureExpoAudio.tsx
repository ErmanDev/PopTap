import { useEffect } from "react";
import { ensureAudioSession } from "../utils/ensureAudioSession";

/**
 * Kicks off `expo-audio` session setup early. Playback also awaits
 * `ensureAudioSession()` so `play()` does not race `setAudioModeAsync`.
 */
export function ConfigureExpoAudio() {
  useEffect(() => {
    void ensureAudioSession();
  }, []);

  return null;
}
