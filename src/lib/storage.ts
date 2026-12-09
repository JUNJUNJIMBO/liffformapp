import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CharacterProfile } from '@/types/character';

const CHARACTER_KEY = 'liffform.character.v1';

export async function loadCharacter(): Promise<CharacterProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(CHARACTER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CharacterProfile;
  } catch {
    return null;
  }
}

export async function saveCharacter(character: CharacterProfile): Promise<void> {
  await AsyncStorage.setItem(CHARACTER_KEY, JSON.stringify(character));
}

export async function clearCharacter(): Promise<void> {
  await AsyncStorage.removeItem(CHARACTER_KEY);
}
