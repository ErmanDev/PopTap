import { Stack } from "expo-router";
import { ConfigureExpoAudio } from "../components/ConfigureExpoAudio";
import { AudioSettingsProvider } from "../context/AudioSettingsContext";
import { BackgroundMusicProvider } from "../context/BackgroundMusicContext";
import { GameSfxProvider } from "../context/GameSfxContext";
import { ThemeProvider } from "../context/ThemeContext";

export default function RootLayout() {
  return (
    <AudioSettingsProvider>
      <ThemeProvider>
        <ConfigureExpoAudio />
        <BackgroundMusicProvider>
          <GameSfxProvider>
            <Stack />
          </GameSfxProvider>
        </BackgroundMusicProvider>
      </ThemeProvider>
    </AudioSettingsProvider>
  );
}
