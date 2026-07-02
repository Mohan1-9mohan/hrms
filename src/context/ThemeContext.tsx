import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ThemeMode,
  ResolvedMode,
  getAdminTheme,
  getHRTheme,
  PortalTheme,
} from "../constants/theme";

const STORAGE_KEY = "@whizzon_theme_mode";

type Portal = "admin" | "hr";

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedMode: ResolvedMode;
  theme: PortalTheme;
  setMode: (mode: ThemeMode) => void;
  portal: Portal;
  setPortal: (p: Portal) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getOSScheme(): ResolvedMode {
  return (Appearance.getColorScheme() as ResolvedMode) || "dark";
}

export function ThemeProvider({
  children,
  initialPortal = "hr",
}: {
  children: React.ReactNode;
  initialPortal?: Portal;
}) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [systemScheme, setSystemScheme] = useState<ResolvedMode>(getOSScheme());
  const [portal, setPortal] = useState<Portal>(initialPortal);
  const [loaded, setLoaded] = useState(false);

  // Load persisted preference on mount
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved === "light" || saved === "dark" || saved === "system") {
          setModeState(saved);
        }
      } catch (e) {
        // ignore
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Listen for OS theme changes via Appearance API
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme((colorScheme as ResolvedMode) || "dark");
    });
    return () => sub.remove();
  }, []);

  // Fallback: re-check OS scheme when app comes to foreground
  // (some emulators/devices don't fire Appearance listener reliably)
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setSystemScheme(getOSScheme());
      }
    });
    return () => sub.remove();
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    AsyncStorage.setItem(STORAGE_KEY, newMode).catch(() => {});
  };

  const resolvedMode: ResolvedMode = mode === "system" ? systemScheme : mode;

  const theme = useMemo(() => {
    return portal === "admin" ? getAdminTheme(resolvedMode) : getHRTheme(resolvedMode);
  }, [portal, resolvedMode]);

  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={{ mode, resolvedMode, theme, setMode, portal, setPortal }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

