export type ThemeId = "sky" | "violet" | "emerald" | "amber" | "rose";

export type ThemePalette = {
  id: ThemeId;
  label: string;
  bg: string;
  surface: string;
  surfaceBorder: string;
  accent: string;
  accentGlow: string;
  onAccent: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  danger: string;
  sheetBg: string;
  sheetBorder: string;
  backdrop: string;
  triggerBg: string;
  triggerBorder: string;
  muteRowBg: string;
  muteRowBorder: string;
  sliderMax: string;
  sliderThumb: string;
  themeChipBorder: string;
  playfieldBg: string;
  playfieldBorder: string;
  overlayScrim: string;
  tertiaryBg: string;
  tertiaryText: string;
};

export const THEME_PRESETS: ThemePalette[] = [
  {
    id: "sky",
    label: "Sky",
    bg: "#0f172a",
    surface: "#1e293b",
    surfaceBorder: "#334155",
    accent: "#38bdf8",
    accentGlow: "#38bdf8",
    onAccent: "#0f172a",
    text: "#f8fafc",
    textMuted: "#94a3b8",
    textSubtle: "#64748b",
    danger: "#f87171",
    sheetBg: "rgba(30, 41, 59, 0.98)",
    sheetBorder: "#475569",
    backdrop: "rgba(15, 23, 42, 0.55)",
    triggerBg: "rgba(30, 41, 59, 0.92)",
    triggerBorder: "#475569",
    muteRowBg: "rgba(15, 23, 42, 0.6)",
    muteRowBorder: "#334155",
    sliderMax: "#475569",
    sliderThumb: "#f8fafc",
    themeChipBorder: "#475569",
    playfieldBg: "#1e293b",
    playfieldBorder: "#334155",
    overlayScrim: "rgba(15, 23, 42, 0.88)",
    tertiaryBg: "#334155",
    tertiaryText: "#e2e8f0",
  },
  {
    id: "violet",
    label: "Violet",
    bg: "#1e1b4b",
    surface: "#312e81",
    surfaceBorder: "#4338ca",
    accent: "#a78bfa",
    accentGlow: "#a78bfa",
    onAccent: "#1e1b4b",
    text: "#f5f3ff",
    textMuted: "#c4b5fd",
    textSubtle: "#7c3aed",
    danger: "#fb7185",
    sheetBg: "rgba(49, 46, 129, 0.98)",
    sheetBorder: "#5b21b6",
    backdrop: "rgba(30, 27, 75, 0.6)",
    triggerBg: "rgba(49, 46, 129, 0.92)",
    triggerBorder: "#5b21b6",
    muteRowBg: "rgba(30, 27, 75, 0.65)",
    muteRowBorder: "#4c1d95",
    sliderMax: "#5b21b6",
    sliderThumb: "#f5f3ff",
    themeChipBorder: "#6d28d9",
    playfieldBg: "#312e81",
    playfieldBorder: "#4338ca",
    overlayScrim: "rgba(30, 27, 75, 0.9)",
    tertiaryBg: "#4c1d95",
    tertiaryText: "#e9d5ff",
  },
  {
    id: "emerald",
    label: "Emerald",
    bg: "#022c22",
    surface: "#064e3b",
    surfaceBorder: "#047857",
    accent: "#34d399",
    accentGlow: "#34d399",
    onAccent: "#022c22",
    text: "#ecfdf5",
    textMuted: "#a7f3d0",
    textSubtle: "#059669",
    danger: "#fb923c",
    sheetBg: "rgba(6, 78, 59, 0.98)",
    sheetBorder: "#059669",
    backdrop: "rgba(2, 44, 34, 0.58)",
    triggerBg: "rgba(6, 78, 59, 0.92)",
    triggerBorder: "#047857",
    muteRowBg: "rgba(2, 44, 34, 0.62)",
    muteRowBorder: "#065f46",
    sliderMax: "#065f46",
    sliderThumb: "#ecfdf5",
    themeChipBorder: "#047857",
    playfieldBg: "#064e3b",
    playfieldBorder: "#047857",
    overlayScrim: "rgba(2, 44, 34, 0.88)",
    tertiaryBg: "#047857",
    tertiaryText: "#d1fae5",
  },
  {
    id: "amber",
    label: "Amber",
    bg: "#451a03",
    surface: "#78350f",
    surfaceBorder: "#b45309",
    accent: "#fbbf24",
    accentGlow: "#fbbf24",
    onAccent: "#451a03",
    text: "#fffbeb",
    textMuted: "#fcd34d",
    textSubtle: "#d97706",
    danger: "#f87171",
    sheetBg: "rgba(120, 53, 15, 0.98)",
    sheetBorder: "#b45309",
    backdrop: "rgba(69, 26, 3, 0.55)",
    triggerBg: "rgba(120, 53, 15, 0.92)",
    triggerBorder: "#b45309",
    muteRowBg: "rgba(69, 26, 3, 0.58)",
    muteRowBorder: "#92400e",
    sliderMax: "#92400e",
    sliderThumb: "#fffbeb",
    themeChipBorder: "#d97706",
    playfieldBg: "#78350f",
    playfieldBorder: "#b45309",
    overlayScrim: "rgba(69, 26, 3, 0.88)",
    tertiaryBg: "#92400e",
    tertiaryText: "#fef3c7",
  },
  {
    id: "rose",
    label: "Rose",
    bg: "#4c0519",
    surface: "#881337",
    surfaceBorder: "#be123c",
    accent: "#fb7185",
    accentGlow: "#fb7185",
    onAccent: "#4c0519",
    text: "#fff1f2",
    textMuted: "#fda4af",
    textSubtle: "#e11d48",
    danger: "#fbbf24",
    sheetBg: "rgba(136, 19, 55, 0.98)",
    sheetBorder: "#be123c",
    backdrop: "rgba(76, 5, 25, 0.58)",
    triggerBg: "rgba(136, 19, 55, 0.92)",
    triggerBorder: "#be123c",
    muteRowBg: "rgba(76, 5, 25, 0.62)",
    muteRowBorder: "#9f1239",
    sliderMax: "#9f1239",
    sliderThumb: "#fff1f2",
    themeChipBorder: "#e11d48",
    playfieldBg: "#881337",
    playfieldBorder: "#be123c",
    overlayScrim: "rgba(76, 5, 25, 0.9)",
    tertiaryBg: "#9f1239",
    tertiaryText: "#ffe4e6",
  },
];

export const DEFAULT_THEME_ID: ThemeId = "sky";

export function themeById(id: string): ThemePalette {
  const found = THEME_PRESETS.find((p) => p.id === id);
  return found ?? THEME_PRESETS[0];
}

export function isThemeId(id: string): id is ThemeId {
  return THEME_PRESETS.some((p) => p.id === id);
}
