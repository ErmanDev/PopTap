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
import {
  DEFAULT_THEME_ID,
  type ThemeId,
  type ThemePalette,
  THEME_PRESETS,
  isThemeId,
  themeById,
} from "../constants/theme";

const STORAGE_KEY_THEME = "poptap_theme_id";

type ThemeContextValue = {
  theme: ThemePalette;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  presets: ThemePalette[];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(DEFAULT_THEME_ID);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY_THEME);
        if (raw != null && isThemeId(raw)) setThemeIdState(raw);
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    AsyncStorage.setItem(STORAGE_KEY_THEME, id).catch(() => {});
  }, []);

  const theme = useMemo(() => themeById(themeId), [themeId]);

  const value = useMemo(
    () => ({ theme, themeId, setThemeId, presets: THEME_PRESETS }),
    [theme, themeId, setThemeId],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
