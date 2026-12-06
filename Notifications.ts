// utils/notifications.ts
//
// Everything that talks to expo-notifications lives here, so the screen
// code only has to say WHAT it wants (check permission, schedule a
// reminder) and not HOW.

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// 'undetermined' = the user hasn't been asked yet.
export type PermissionState = 'granted' | 'denied' | 'undetermined';

// Android groups notifications into "channels". We create one for reminders.
const ANDROID_CHANNEL_ID = 'reminders';

// Decides what happens when a notification arrives WHILE the app is open.
// Without this, notifications that fire while the app is on screen would
// be silently dropped, which makes testing confusing. Call it once when
// the app starts.
export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// On Android 13 and newer, the permission prompt only appears if a
// notification channel already exists, so this runs before we ask.
async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

// Reads the current permission WITHOUT showing a prompt. Used to display
// the status on screen.
export async function getPermissionState(): Promise<PermissionState> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) {
    return 'granted';
  }
  return String(settings.status) === 'denied' ? 'denied' : 'undetermined';
}

// Makes sure notifications are allowed, asking the user if necessary.
// Returns 'granted' only when scheduling is allowed.
export async function ensurePermission(): Promise<PermissionState> {
  await ensureAndroidChannel();

  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) {
    return 'granted';
  }

  // Once a user has denied permission for good, the system won't show the
  // prompt again; they have to change it in Settings.
  if (!settings.canAskAgain) {
    return 'denied';
  }

  const result = await Notifications.requestPermissionsAsync();
  return result.granted ? 'granted' : 'denied';
}

// Schedules one local notification to appear after the given number of
// seconds. Returns the notification's id.
export async function scheduleReminder(
  title: string,
  body: string,
  seconds: number
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: ANDROID_CHANNEL_ID,
    },
  });
}

// How many reminders are scheduled but haven't fired yet.
export async function getPendingCount(): Promise<number> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  return pending.length;
}

// Cancels every reminder that hasn't fired yet.
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
