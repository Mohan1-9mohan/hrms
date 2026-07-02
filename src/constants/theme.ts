// ── Brand colors (same in both modes) ─────────────────────────────
export const ADMIN_PRIMARY = "#910412";
export const ADMIN_GRADIENT_DARK: readonly string[] = ["#1a0000", "#0D0D0D", "#1a0005"];
export const ADMIN_GRADIENT_LIGHT: readonly string[] = ["#FBEAEA", "#FFFFFF", "#FBEAEA"];

export const HR_PRIMARY = "#0343a8";
export const HR_GRADIENT_DARK: readonly string[] = ["#000a1a", "#0D0D0D", "#00051a"];
export const HR_GRADIENT_LIGHT: readonly string[] = ["#EAF1FB", "#FFFFFF", "#EAF1FB"];

// ── Mode type ───────────────────────────────────────────────────────
export type ThemeMode = "light" | "dark" | "system";
export type ResolvedMode = "light" | "dark";

// ── Shared palette per resolved mode ───────────────────────────────
export const PALETTE = {
  dark: {
    GLASS_BG: "rgba(255,255,255,0.05)",
    GLASS_BORDER: "rgba(255,255,255,0.12)",
    TEXT_PRIMARY: "#FFFFFF",
    TEXT_SECONDARY: "#A0A0A0",
    BACKGROUND: "#0D0D0D",
    DARK_CARD2: "#161616",
    DARK_BORDER2: "rgba(255,255,255,0.10)",
    SIDEBAR_BG: "rgba(10, 10, 10, 0.8)",
  },
  light: {
    GLASS_BG: "rgba(0,0,0,0.03)",
    GLASS_BORDER: "rgba(0,0,0,0.10)",
    TEXT_PRIMARY: "#1A1A1A",
    TEXT_SECONDARY: "#5A5A5A",
    BACKGROUND: "#F5F5F7",
    DARK_CARD2: "#FFFFFF",
    DARK_BORDER2: "rgba(0,0,0,0.08)",
    SIDEBAR_BG: "rgba(255, 255, 255, 0.9)",
  },
} as const;

// ── Portal theme builders ───────────────────────────────────────────
export function getAdminTheme(mode: ResolvedMode) {
  const p = PALETTE[mode];
  return {
    primary: ADMIN_PRIMARY,
    dark: mode === "dark" ? "#1a0000" : "#FBEAEA",
    light: mode === "dark" ? "rgba(145, 4, 18, 0.15)" : "rgba(145, 4, 18, 0.10)",
    gradient: mode === "dark" ? ADMIN_GRADIENT_DARK : ADMIN_GRADIENT_LIGHT,
    sidebarBg: p.SIDEBAR_BG,
    activeItemBg: mode === "dark" ? "rgba(145, 4, 18, 0.2)" : "rgba(145, 4, 18, 0.12)",
    activeItemText: mode === "dark" ? "#FFFFFF" : "#910412",
    background: p.BACKGROUND,
    cardBg: p.GLASS_BG,
    cardBg2: mode === "dark" ? p.DARK_CARD2 : "#FBEAEA",
    textPrimary: p.TEXT_PRIMARY,
    textSecondary: p.TEXT_SECONDARY,
    border: p.GLASS_BORDER,
    border2: p.DARK_BORDER2,
    success: "rgba(0, 200, 100, 0.8)",
    warning: "rgba(255, 100, 0, 0.8)",
    danger: "rgba(255, 50, 50, 0.8)",
    portalLabel: "ADMIN PORTAL",
    mode,
  };
}

export function getHRTheme(mode: ResolvedMode) {
  const p = PALETTE[mode];
  return {
    primary: HR_PRIMARY,
    dark: mode === "dark" ? "#000a1a" : "#EAF1FB",
    light: mode === "dark" ? "rgba(3, 67, 168, 0.15)" : "rgba(3, 67, 168, 0.10)",
    gradient: mode === "dark" ? HR_GRADIENT_DARK : HR_GRADIENT_LIGHT,
    sidebarBg: p.SIDEBAR_BG,
    activeItemBg: mode === "dark" ? "rgba(3, 67, 168, 0.2)" : "rgba(3, 67, 168, 0.12)",
    activeItemText: mode === "dark" ? "#FFFFFF" : "#0343a8",
    background: p.BACKGROUND,
    cardBg: p.GLASS_BG,
    cardBg2: mode === "dark" ? p.DARK_CARD2 : "#EAF1FB",
    textPrimary: p.TEXT_PRIMARY,
    textSecondary: p.TEXT_SECONDARY,
    border: p.GLASS_BORDER,
    border2: p.DARK_BORDER2,
    success: "rgba(0, 200, 100, 0.8)",
    warning: "rgba(255, 100, 0, 0.8)",
    danger: "rgba(255, 50, 50, 0.8)",
    portalLabel: "HR PORTAL",
    mode,
  };
}

export type PortalTheme = ReturnType<typeof getAdminTheme>;