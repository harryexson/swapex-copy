// Mirrors src/index.css + tailwind.config.js (web) so the RN app and
// web app read as the same brand: warm-neutral dark theme, emerald accent.
export const colors = {
  background: "#161616",
  deep: "#070707",
  surface: "#0F0F0F", // recessed (inputs, wells)
  surfaceAlt: "#1F1F1F", // card base
  surfaceElevated: "#242424", // elevated / hover

  warmSurface1: "#1B100A",
  warmSurface2: "#281D17",
  warmSurface3: "#281F1A",
  warmSurface4: "#382E29",

  border: "rgba(255,255,255,0.10)",
  borderSoft: "rgba(255,255,255,0.06)",
  borderStrong: "rgba(255,255,255,0.10)",

  textPrimary: "#ffffff",
  textSecondary: "#a3a3a3",
  textMuted: "#737373",

  accent: "#26C090",
  accentStrong: "#34D6A0", // hover/lighter
  accentSoft: "rgba(38, 192, 144, 0.12)",
  accentText: "#070707", // dark text on accent

  actionBlue: "#1d64f2",
  success: "#26C090",
  danger: "#f43f5e",
  warning: "#f59e0b",

  white: "#ffffff",
};

export const gradients = {
  hero: ["#1F1F1F", "#161616", "#070707"] as const,
  accent: ["#26C090", "#1FA87C", "#26C090"] as const,
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const spacing = (n: number) => n * 4;
