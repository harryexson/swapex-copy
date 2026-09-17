// Mirrors src/index.css + tailwind.config.js (web) so the RN app and
// web app read as the same brand: light theme, gold/amber accent.
export const colors = {
  background: "#f9fafb", // gray-50
  surface: "#ffffff", // white cards
  surfaceAlt: "#f3f4f6", // gray-100
  border: "#e5e7eb", // gray-200
  borderStrong: "#d1d5db", // gray-300
  textPrimary: "#111827", // gray-900
  textSecondary: "#6b7280", // gray-500
  textMuted: "#9ca3af", // gray-400

  accent: "#fbbf24", // amber-400
  accentStrong: "#f59e0b", // amber-500
  accentSoft: "rgba(251, 191, 36, 0.12)",
  accentText: "#111827", // dark text on amber (not white — amber-400 is light)

  actionBlue: "#1d64f2",
  success: "#10b981", // emerald-500
  danger: "#f43f5e", // rose-500
  warning: "#f59e0b",

  white: "#ffffff",
};

export const gradients = {
  hero: ["#ffffff", "#f9fafb", "#ffffff"] as const,
  accent: ["#fbbf24", "#f97316", "#fbbf24"] as const,
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const spacing = (n: number) => n * 4;
