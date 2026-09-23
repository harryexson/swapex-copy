// Mirrors src/index.css + tailwind.config.js (web) so the RN app and
// web app read as the same brand: light theme, black primary CTA, gold accent.
export const colors = {
  background: "#ffffff",
  deep: "#111111",
  surface: "#ffffff", // cards
  surfaceAlt: "#f5f5f6", // recessed (inputs, wells)
  surfaceElevated: "#f0f0f1", // hover/pressed

  border: "#e5e7eb",
  borderSoft: "#f0f0f1",
  borderStrong: "#d1d5db",

  textPrimary: "#111111",
  textSecondary: "#6b7280",
  textMuted: "#9ca3af",

  // Primary CTA convention (black pill buttons, active nav/filter states)
  primary: "#111111",
  primaryText: "#ffffff",

  // Accent convention (ratings, links, badges, highlight circles)
  accent: "#f59e0b",
  accentStrong: "#d97706", // hover/pressed
  accentSoft: "rgba(245, 158, 11, 0.12)",
  accentText: "#111111", // dark text on accent

  actionBlue: "#1d64f2",
  success: "#10b981",
  danger: "#ef4444",
  warning: "#f59e0b",

  white: "#ffffff",
};

export const gradients = {
  hero: ["#ffffff", "#fafafa", "#ffffff"] as const,
  accent: ["#f59e0b", "#d97706", "#f59e0b"] as const,
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const spacing = (n: number) => n * 4;
