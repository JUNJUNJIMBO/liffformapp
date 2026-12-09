import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarDayStyle, CalendarStamp } from '@/calendar/types';

const KEY = 'little-orbit.calendar.decor.v1';

const DEFAULT_STAMPS: CalendarStamp[] = [
  { id: 'stamp_leaf', glyph: '🍃', unlock: 'free' },
  { id: 'stamp_star', glyph: '✦', unlock: 'free' },
  { id: 'stamp_moon', glyph: '☾', unlock: 'mission' },
];

type DecorState = {
  dayStyles: CalendarDayStyle[];
  stampsCatalog: CalendarStamp[];
};

type CalendarDecorContextValue = DecorState & {
  ready: boolean;
  setDayTint: (dateKey: string, token: CalendarDayStyle['backgroundToken']) => void;
  toggleStamp: (dateKey: string, stampId: string) => void;
};

const CalendarDecorContext = createContext<CalendarDecorContextValue | null>(null);

export function CalendarDecorProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dayStyles, setDayStyles] = useState<CalendarDayStyle[]>([]);
  const [stampsCatalog] = useState(DEFAULT_STAMPS);

  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(KEY).then((raw) => {
      if (!alive) return;
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as DecorState;
          if (Array.isArray(parsed.dayStyles)) setDayStyles(parsed.dayStyles);
        } catch {
          /* ignore */
        }
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void AsyncStorage.setItem(KEY, JSON.stringify({ dayStyles, stampsCatalog }));
  }, [dayStyles, stampsCatalog, ready]);

  const setDayTint = useCallback((dateKey: string, token: CalendarDayStyle['backgroundToken']) => {
    setDayStyles((prev) => {
      const existing = prev.find((d) => d.dateKey === dateKey);
      if (existing) {
        return prev.map((d) =>
          d.dateKey === dateKey ? { ...d, backgroundToken: token } : d,
        );
      }
      return [...prev, { dateKey, backgroundToken: token, stampIds: [] }];
    });
  }, []);

  const toggleStamp = useCallback((dateKey: string, stampId: string) => {
    setDayStyles((prev) => {
      const existing = prev.find((d) => d.dateKey === dateKey);
      if (!existing) {
        return [...prev, { dateKey, stampIds: [stampId] }];
      }
      const has = existing.stampIds.includes(stampId);
      const stampIds = has
        ? existing.stampIds.filter((id) => id !== stampId)
        : [...existing.stampIds, stampId];
      return prev.map((d) => (d.dateKey === dateKey ? { ...d, stampIds } : d));
    });
  }, []);

  const value = useMemo(
    () => ({ ready, dayStyles, stampsCatalog, setDayTint, toggleStamp }),
    [ready, dayStyles, stampsCatalog, setDayTint, toggleStamp],
  );

  return (
    <CalendarDecorContext.Provider value={value}>{children}</CalendarDecorContext.Provider>
  );
}

export function useCalendarDecor() {
  const ctx = useContext(CalendarDecorContext);
  if (!ctx) throw new Error('useCalendarDecor must be used within CalendarDecorProvider');
  return ctx;
}
