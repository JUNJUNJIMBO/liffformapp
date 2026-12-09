/**
 * Google Calendar OAuth scaffold (Phase B).
 * Live OAuth client IDs are not required yet — placeholders only.
 */

export type GoogleOAuthConfig = {
  /** Web / Expo AuthSession client id */
  expoClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
  /** Readonly scope */
  scopes: string[];
};

/** Read from env when available; empty means “not configured”. */
export function getGoogleOAuthConfig(): GoogleOAuthConfig {
  return {
    expoClientId: process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID || undefined,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_IOS_CLIENT_ID || undefined,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_ANDROID_CLIENT_ID || undefined,
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  };
}

export function isGoogleOAuthConfigured(): boolean {
  const c = getGoogleOAuthConfig();
  return Boolean(c.expoClientId || c.iosClientId || c.androidClientId);
}
