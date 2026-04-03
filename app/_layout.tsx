import { Stack } from "expo-router";
import { AudioSettingsProvider } from "../context/AudioSettingsContext";
import { BackgroundMusicProvider } from "../context/BackgroundMusicContext";
import { GameSfxProvider } from "../context/GameSfxContext";

export default function RootLayout() {
  return (
    <AudioSettingsProvider>
      <BackgroundMusicProvider>
        <GameSfxProvider>
          <Stack />
        </GameSfxProvider>
      </BackgroundMusicProvider>
    </AudioSettingsProvider>
  );
}
