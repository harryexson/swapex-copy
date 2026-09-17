// Mirrors src/index.css + tailwind.config.js (web) so the RN app and
// web app read as the same brand: dark premium theme, gold/amber accent.
export const colors = {
  background: "#08090c", // near-black
  surface: "#111318", // elevated glass-like card surface (solid, RN has no backdrop-blur)
  surfaceAlt: "#16181f",
  border: "rgba(255,255,255,0.1)",
  borderStrong: "rgba(255,255,255,0.16)",
  textPrimary: "#ffffff",
  textSecondary: "#d4d4d4", // neutral-300
  textMuted: "#a3a3a3", // neutral-400

  accent: "#fbbf24", // amber-400
  accentStrong: "#fcd34d", // amber-300 (hover/lighter)
  accentSoft: "rgba(251, 191, 36, 0.12)",
  accentText: "#000000", // dark text on amber (not white — amber-400 is light)

  actionBlue: "#1d64f2",
  success: "#10b981", // emerald-500
  danger: "#f43f5e", // rose-500
  warning: "#f59e0b",

  white: "#ffffff",
};

export const gradients = {
  hero: ["#0b0c10", "#08090c", "#000000"] as const,
  accent: ["#fbbf24", "#f97316", "#fbbf24"] as const,
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const spacing = (n: number) => n * 4;
