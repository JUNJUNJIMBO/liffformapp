import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  NotoSansJP_400Regular,
  NotoSansJP_500Medium,
  NotoSansJP_700Bold,
} from '@expo-google-fonts/noto-sans-jp';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getTheme, listThemes } from '@/design/themes/registry';
import type { ThemeId, ThemePack } from '@/design/tokens/types';

const THEME_KEY = '@liffform/theme_id_v1';

type ThemeContextValue = {
  theme: ThemePack;
  themeId: ThemeId;
  themes: ThemePack[];
  fontsReady: boolean;
  setThemeId: (id: ThemeId) => void;
  cycleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>('default');
  const [ready, setReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    NotoSansJP_400Regular,
    NotoSansJP_500Medium,
    NotoSansJP_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_KEY);
        if (!cancelled && stored && ['default', 'dark', 'japanese', 'pixel'].includes(stored)) {
          setThemeIdState(stored as ThemeId);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    void AsyncStorage.setItem(THEME_KEY, id);
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemeId[] = ['default', 'dark', 'japanese', 'pixel'];
    const idx = order.indexOf(themeId);
    setThemeId(order[(idx + 1) % order.length]);
  }, [themeId, setThemeId]);

  const theme = useMemo(() => getTheme(themeId), [themeId]);
  const themes = useMemo(() => listThemes(), []);

  const value = useMemo(
    () => ({
      theme,
      themeId,
      themes,
      fontsReady: fontsLoaded && ready,
      setThemeId,
      cycleTheme,
    }),
    [theme, themeId, themes, fontsLoaded, ready, setThemeId, cycleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
