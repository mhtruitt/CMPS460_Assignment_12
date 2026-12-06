# Test Log: Mobile Reminder

Device / emulator: ______________________  OS version: ______________  Expo SDK: ________

Run each test, then fill in the **Actual result** and **Pass/Fail** columns from what you really saw on your device. The expected results describe how the app is designed to behave.

| # | Test case | Steps | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| 1 | Permission granted (first run) | Fresh install. Leave the default message. Tap **5 sec**. When the system prompt appears, tap **Allow**. | Prompt appears. Green message "Reminder scheduled! It will appear in 5 seconds." Badge changes to "Notifications: allowed". The notification appears after about 5 seconds. | | |
| 2 | Custom message | Replace the message with `Bring your water bottle`. Tap **5 sec**. | The notification body is exactly `Bring your water bottle`, and the title matches the selected reminder type. | | |
| 3 | 15-second button | Tap **15 sec**. | Green message says 15 seconds. The notification appears about 15 seconds later (not at 5). | | |
| 4 | 30-second button | Tap **30 sec**. | Green message says 30 seconds. The notification appears about 30 seconds later. | | |
| 5 | Empty message | Clear the message box. Tap **5 sec**. | Red message "Please type a reminder message first." No notification is scheduled. | | |
| 6 | Change reminder type | Tap **Sports**, then **5 sec**. | The notification title is "Practice Reminder". | | |
| 7 | Permission denied (prompt) | Reset permissions (see README). Tap **5 sec**. When the prompt appears, tap **Don't Allow**. | Red message explaining notifications are off, with an **Open Settings** button. Badge shows "Notifications: blocked". No notification arrives. | | |
| 8 | Permission stays denied | After test 7, tap **5 sec** again. | No system prompt appears. The same red message and **Open Settings** button show. Nothing is scheduled. | | |
| 9 | Re-enable in Settings | Tap **Open Settings**, turn notifications on, return to the app. | Badge updates to "Notifications: allowed" without restarting. Tapping **5 sec** now schedules a reminder. | | |
| 10 | Cancel reminders | Tap **30 sec**, then right away tap **Cancel all scheduled reminders**. | Green message "Cancelled 1 pending reminder." No notification arrives after 30 seconds. | | |
| 11 | App in background | Tap **15 sec**, then press the Home button. | The notification appears while the app is in the background. | | |
