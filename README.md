# Mobile Reminder (MobileReminderDemo)

A React Native / Expo app that schedules local reminder notifications. The user picks a reminder type (School, Sports, or Personal), types a message, and chooses to be reminded in 5, 15, or 30 seconds. Notification permission is requested when it is first needed, and a denial is explained instead of ignored.

## Features

| Requirement | Where |
|---|---|
| Clean interface with a title and instructions | `App.tsx` (title, "How to use" card) |
| Custom reminder message with `TextInput` | `App.tsx` (message box) |
| At least two scheduling choices | 5, 15, and 30 second buttons (`DELAY_OPTIONS` in `data/categories.ts`) |
| Request permission and handle denial | `ensurePermission()` in `utils/notifications.ts`, red message and **Open Settings** button in `App.tsx` |
| Success or error feedback | Green and red message box in `App.tsx` |
| Test log with at least five cases | `TEST_LOG.md` (eleven cases) |
| Reminder wording for school, sports, or personal use | Reminder types in `data/categories.ts` |
| Extra | Live permission badge, cancel-all button, activity log |

## Requirements

- Node.js (LTS) and npm
- The **Expo Go** app on a phone, or an iOS Simulator / Android emulator (local notifications work on both)
- Expo SDK **53 or newer**. The notification handler uses `shouldShowBanner` and `shouldShowList`, and the trigger uses `SchedulableTriggerInputTypes`, which are the current `expo-notifications` APIs. `create-expo-app@latest` gives you a new enough SDK.

## Setup

### 1. Create the project and install `expo-notifications`

```bash
npx create-expo-app@latest MobileReminderDemo --template blank-typescript
cd MobileReminderDemo
npx expo install expo-notifications
```

### 2. Add the source files

Replace the generated `App.tsx` with the one in this repository, and copy in the `utils/` and `data/` folders.

### 3. Run the app

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS) on a phone on the same Wi-Fi network, or press `a` / `i` to open an emulator or simulator.

### 4. Schedule a notification

1. Tap **5 sec**.
2. Allow notifications when the system asks.
3. Wait for the notification (or press Home to leave the app first).

This app uses **local** notifications only. Remote push notifications are not needed and are not supported in Expo Go on Android since SDK 53.

## Customizing the reminders

The wording lives in `data/categories.ts`. Each reminder type has a `title` (the notification title) and an `exampleMessage` (the starting message text). Edit them to match your own school, sports, or personal reminders. The delay choices are the `DELAY_OPTIONS` array in the same file (for example `[5, 15, 30]`).

## Testing permissions

The app shows the current permission in a badge at the top ("allowed", "blocked", or "not requested yet").

**Granted:** tap a time button and choose **Allow** at the system prompt.

**Denied:**

- First, get the prompt again. On iOS, delete and reinstall Expo Go (or the app). On Android, turn the permission off in *Settings > Apps > Expo Go > Notifications* and clear the app's data if the prompt does not come back.
- Tap a time button and choose **Don't Allow**.
- The app shows a red message with an **Open Settings** button, and nothing is scheduled.

After a permanent denial the system will not show the prompt again; the user must enable notifications in Settings. When you return to the app, the badge updates by itself.

Record your results in `TEST_LOG.md`.

## Screenshots to submit

1. The home screen with the title and instructions
2. The system permission prompt
3. The green success message after scheduling
4. The received notification (showing your custom title and message)
5. The denied state: red message, **Open Settings** button, and the "blocked" badge
6. The activity log showing several actions

## Project structure

```
MobileReminderDemo/
├── App.tsx                    # Interface, state, and event handling
├── utils/notifications.ts     # Permission and scheduling functions (expo-notifications)
├── data/categories.ts         # Reminder types and delay options
├── TEST_LOG.md                # Test cases and results
└── README.md
```

## Design decisions

- **Permission is requested at the moment it is needed.** The prompt appears when the user taps a time button, not when the app launches, so it is clear why notifications are wanted.
- **Denial is explained, not ignored.** The message says nothing was scheduled and offers **Open Settings**, since the system will not ask again.
- **An Android notification channel is created first.** Android 13 and newer only show the permission prompt if a channel already exists.
- **A notification handler is set at startup.** Without it, a notification that fires while the app is open would not be shown, which makes testing confusing.
- **The permission badge refreshes when the app returns to the foreground,** so changes made in Settings show up immediately.
- **Empty messages are rejected** before asking for permission or scheduling anything.
- **Notification code is kept in `utils/notifications.ts`,** so the screen only calls simple functions.

## Troubleshooting

- **Nothing appears after the delay:** check that notifications are allowed for Expo Go in the phone's Settings, and that Do Not Disturb or a Focus mode is off.
- **"shouldShowBanner" or "SchedulableTriggerInputTypes" errors:** your Expo SDK is older than 53. Create the project with `create-expo-app@latest`.
- **No permission prompt on Android:** the prompt only appears on Android 13 (API 33) and newer. On older versions, permission is granted automatically.
- **Prompt never appears again:** the system does not re-prompt after a permanent denial. Use **Open Settings**.
