import { useCallback, useEffect, useState } from 'react';

import { clearCharacter, loadCharacter, saveCharacter } from '@/lib/storage';
import type { CharacterProfile } from '@/types/character';

export function useCharacter() {
  const [character, setCharacter] = useState<CharacterProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await loadCharacter();
      if (mounted) {
        setCharacter(stored);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const upsert = useCallback(async (next: CharacterProfile) => {
    setCharacter(next);
    await saveCharacter(next);
  }, []);

  const equip = useCallback(
    async (patch: Partial<Pick<CharacterProfile, 'equippedOutfitId' | 'equippedAccessoryId'>>) => {
      setCharacter((current) => {
        if (!current) return current;
        const next = { ...current, ...patch };
        void saveCharacter(next);
        return next;
      });
    },
    [],
  );

  const reset = useCallback(async () => {
    await clearCharacter();
    setCharacter(null);
  }, []);

  return { character, loading, upsert, equip, reset };
}
