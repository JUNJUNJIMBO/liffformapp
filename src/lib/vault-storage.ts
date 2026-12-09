import AsyncStorage from '@react-native-async-storage/async-storage';

import type { VaultNote, VaultState } from '@/types/vault';

const KEY = 'little-orbit.vault-notes.v1';

function seed(): VaultState {
  const now = new Date().toISOString();
  const notes: VaultNote[] = [
    {
      id: 'wifi-home',
      title: 'Home Wi‑Fi',
      body: 'OrbitGuest / little-orbit-2026',
      category: 'wifi',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'address-home',
      title: 'Home address',
      body: '1-2-3 Quiet Street, Soft Town',
      category: 'address',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'account-demo',
      title: 'Streaming account',
      body: 'orbit@example.com',
      category: 'account',
      createdAt: now,
      updatedAt: now,
    },
  ];
  return { notes };
}

export async function loadVault(): Promise<VaultState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seed();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as VaultState;
    if (!Array.isArray(parsed.notes)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export async function saveVault(state: VaultState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
