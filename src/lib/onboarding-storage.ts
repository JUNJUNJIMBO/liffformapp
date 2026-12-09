import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'little-orbit.onboarding.v1';

export type OnboardingState = {
  completed: boolean;
  completedAt: string | null;
};

export async function loadOnboarding(): Promise<OnboardingState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { completed: false, completedAt: null };
    const parsed = JSON.parse(raw) as OnboardingState;
    return {
      completed: Boolean(parsed.completed),
      completedAt: parsed.completedAt ?? null,
    };
  } catch {
    return { completed: false, completedAt: null };
  }
}

export async function completeOnboarding(): Promise<void> {
  const next: OnboardingState = {
    completed: true,
    completedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function resetOnboarding(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
