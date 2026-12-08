import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar/legacy';

/** Request calendar read permission only when the user taps connect. */
export async function requestDeviceCalendarPermission(): Promise<{
  granted: boolean;
  unsupported: boolean;
}> {
  if (Platform.OS === 'web') {
    return { granted: false, unsupported: true };
  }
  try {
    const current = await Calendar.getCalendarPermissionsAsync();
    if (current.granted) return { granted: true, unsupported: false };
    if (!current.canAskAgain) return { granted: false, unsupported: false };
    const next = await Calendar.requestCalendarPermissionsAsync();
    return { granted: next.granted, unsupported: false };
  } catch {
    return { granted: false, unsupported: false };
  }
}
