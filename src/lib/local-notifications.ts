import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

let handlerReady = false;

function ensureHandler() {
  if (handlerReady || Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  handlerReady = true;
}

/** Request permission for local character tips. No-op on web. */
export async function ensureLocalNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  ensureHandler();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

/**
 * Schedule a gentle one-shot local tip (demo-friendly delay).
 * Safe to call repeatedly — cancels previous tip with same id.
 */
export async function scheduleCharacterTipNotification(body: string, delaySeconds = 45): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  ensureHandler();
  const ok = await ensureLocalNotificationPermission();
  if (!ok) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('character-tips', {
      name: 'Character tips',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'LITTLE ORBIT',
      body,
      data: { kind: 'character-tip' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(5, delaySeconds),
      repeats: false,
      ...(Platform.OS === 'android' ? { channelId: 'character-tips' } : {}),
    },
  });
  return true;
}
