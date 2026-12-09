import { getShareExtensionKey } from 'expo-share-intent';

/**
 * Expo Router entry for share-extension / share-intent deep links.
 * Native share opens the app with a dataUrl key; we route to /shareintent.
 */
export function redirectSystemPath({ path }: { path: string; initial: string }) {
  try {
    if (path.includes(`dataUrl=${getShareExtensionKey()}`)) {
      return '/shareintent';
    }
    return path;
  } catch {
    return '/';
  }
}
