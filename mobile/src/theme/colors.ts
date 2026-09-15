// Mirrors tailwind.config.js (web) + swapex_flutter/lib/core/theme/app_colors.dart
// so the RN app, web app, and legacy Flutter app all read as the same brand.
export const colors = {
  background: "#020617", // slate-950
  surface: "#0f172a", // slate-900
  surfaceAlt: "#1e293b", // slate-800
  border: "#1e293b", // slate-800
  borderStrong: "#334155", // slate-700
  textPrimary: "#f1f5f9", // slate-100
  textSecondary: "#94a3b8", // slate-400
  textMuted: "#64748b", // slate-500

  accent: "#f59e0b", // amber-500
  accentStrong: "#d97706", // amber-600
  accentSoft: "rgba(245, 158, 11, 0.1)",

  actionBlue: "#1d64f2",
  success: "#10b981", // emerald-500
  danger: "#f43f5e", // rose-500
  warning: "#f59e0b",

  white: "#ffffff",
};

export const gradients = {
  hero: ["#0f172a", "#1e293b", "#020617"] as const,
  accent: ["#f59e0b", "#f97316", "#f59e0b"] as const,
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const spacing = (n: number) => n * 4;
