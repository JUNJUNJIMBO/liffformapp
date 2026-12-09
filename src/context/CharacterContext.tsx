import { createContext, useContext, type ReactNode } from 'react';

import { useCharacter } from '@/hooks/useCharacter';
import type { CharacterProfile } from '@/types/character';

type CharacterContextValue = {
  character: CharacterProfile | null;
  loading: boolean;
  upsert: (next: CharacterProfile) => Promise<void>;
  equip: (
    patch: Partial<Pick<CharacterProfile, 'equippedOutfitId' | 'equippedAccessoryId'>>,
  ) => Promise<void>;
  reset: () => Promise<void>;
};

const CharacterContext = createContext<CharacterContextValue | null>(null);

export function CharacterProvider({ children }: { children: ReactNode }) {
  const value = useCharacter();
  return <CharacterContext.Provider value={value}>{children}</CharacterContext.Provider>;
}

export function useCharacterContext() {
  const ctx = useContext(CharacterContext);
  if (!ctx) {
    throw new Error('useCharacterContext must be used within CharacterProvider');
  }
  return ctx;
}
