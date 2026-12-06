// App.tsx
//
// Mobile Reminder: the user picks a reminder type, types a message, and
// schedules a local notification to appear after 5, 15, or 30 seconds.
// Notification permission is requested the first time the user tries to
// schedule, and a denial is explained instead of ignored.

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StatusBar as NativeStatusBar,
  AppState,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  PermissionState,
  configureNotifications,
  getPermissionState,
  ensurePermission,
  scheduleReminder,
  getPendingCount,
  cancelAllReminders,
} from './utils/notifications';
import { CATEGORIES, DELAY_OPTIONS } from './data/categories';

// Set up how notifications behave when the app is open (runs once).
configureNotifications();

// Feedback shown to the user after an action.
type Feedback = {
  kind: 'success' | 'error';
  text: string;
  offerSettings?: boolean; // show an "Open Settings" button
};

const MAX_LOG_ENTRIES = 6;

export default function App() {
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [message, setMessage] = useState(CATEGORIES[0].exampleMessage);
  const [permission, setPermission] = useState<PermissionState>('undetermined');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const category = CATEGORIES.find((item) => item.id === categoryId) ?? CATEGORIES[0];

  // Adds a timestamped line to the activity log (newest first).
  const addLog = (text: string) => {
    const line = `${new Date().toLocaleTimeString()}  ${text}`;
    setLog((previous) => [line, ...previous].slice(0, MAX_LOG_ENTRIES));
  };

  // Reads the permission status and shows it on screen. Runs on start and
  // whenever the app returns to the foreground, so the status updates
  // after the user changes it in the phone's Settings.
  const refreshPermission = useCallback(async () => {
    try {
      setPermission(await getPermissionState());
    } catch (error) {
      console.error('Could not read notification permission:', error);
    }
  }, []);

  useEffect(() => {
    refreshPermission();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshPermission();
      }
    });
    return () => subscription.remove();
  }, [refreshPermission]);

  // Picking a type changes the notification title. If the message box is
  // empty or still holds another type's example, swap in this type's
  // example; otherwise leave the user's own text alone.
  const handleSelectCategory = (id: string) => {
    const next = CATEGORIES.find((item) => item.id === id);
    if (!next) {
      return;
    }
    const messageIsExample =
      message.trim() === '' || CATEGORIES.some((item) => item.exampleMessage === message);
    setCategoryId(id);
    if (messageIsExample) {
      setMessage(next.exampleMessage);
    }
  };

  // Runs when a "Remind me in ..." button is pressed.
  const handleSchedule = async (seconds: number) => {
    const trimmed = message.trim();
    if (trimmed === '') {
      setFeedback({ kind: 'error', text: 'Please type a reminder message first.' });
      addLog('Blocked: empty message');
      return;
    }

    setFeedback(null);
    setIsScheduling(true);

    try {
      // Ask for permission now, when the user actually wants a reminder.
      const result = await ensurePermission();
      setPermission(result);

      if (result !== 'granted') {
        setFeedback({
          kind: 'error',
          text: "Notifications are turned off, so your reminder was not scheduled. Turn them on in your phone's Settings, then try again.",
          offerSettings: true,
        });
        addLog('Permission denied: nothing scheduled');
        return;
      }

      await scheduleReminder(category.title, trimmed, seconds);
      setFeedback({
        kind: 'success',
        text: `Reminder scheduled! It will appear in ${seconds} seconds.`,
      });
      addLog(`Scheduled "${category.title}" for ${seconds}s`);
    } catch (error) {
      console.error('Scheduling failed:', error);
      setFeedback({
        kind: 'error',
        text: "Something went wrong and the reminder wasn't scheduled. Please try again.",
      });
      addLog('Error while scheduling');
    } finally {
      setIsScheduling(false);
    }
  };

  // Cancels every reminder that hasn't fired yet.
  const handleCancelAll = async () => {
    try {
      const pending = await getPendingCount();
      await cancelAllReminders();
      const text =
        pending === 0
          ? 'There were no pending reminders to cancel.'
          : `Cancelled ${pending} pending reminder${pending === 1 ? '' : 's'}.`;
      setFeedback({ kind: 'success', text });
      addLog(`Cancelled ${pending} pending`);
    } catch (error) {
      console.error('Cancel failed:', error);
      setFeedback({ kind: 'error', text: "Couldn't cancel the reminders. Please try again." });
      addLog('Error while cancelling');
    }
  };

  const openSettings = () => {
    Linking.openSettings().catch((error) => console.warn('Could not open settings:', error));
  };

  // Text and colors for the permission status badge.
  const permissionLabel =
    permission === 'granted'
      ? 'Notifications: allowed'
      : permission === 'denied'
      ? 'Notifications: blocked'
      : 'Notifications: not requested yet';
  const permissionStyle =
    permission === 'granted'
      ? styles.badgeGranted
      : permission === 'denied'
      ? styles.badgeDenied
      : styles.badgeNeutral;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Mobile Reminder</Text>
          <Text style={styles.subtitle}>Schedule a reminder and get a notification.</Text>

          {/* Instructions */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>How to use</Text>
            <Text style={styles.instruction}>1. Choose a reminder type.</Text>
            <Text style={styles.instruction}>2. Type your reminder message.</Text>
            <Text style={styles.instruction}>3. Tap how long to wait. The first time, allow notifications when asked.</Text>
            <Text style={styles.instruction}>4. Wait for the notification (you can also press Home to leave the app).</Text>
          </View>

          <View style={[styles.badge, permissionStyle]}>
            <Text style={styles.badgeText}>{permissionLabel}</Text>
          </View>

          {/* Reminder type */}
          <Text style={styles.label}>Reminder type</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((item) => {
              const selected = item.id === categoryId;
              return (
                <Pressable
                  key={item.id}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => handleSelectCategory(item.id)}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Custom message */}
          <Text style={styles.label}>Reminder message</Text>
          <TextInput
            style={styles.input}
            value={message}
            onChangeText={setMessage}
            placeholder="What should we remind you about?"
            maxLength={120}
            multiline
          />

          {/* Scheduling choices */}
          <Text style={styles.label}>Remind me in</Text>
          <View style={styles.delayRow}>
            {DELAY_OPTIONS.map((seconds) => (
              <Pressable
                key={seconds}
                style={[styles.delayButton, isScheduling && styles.buttonDisabled]}
                onPress={() => handleSchedule(seconds)}
                disabled={isScheduling}
              >
                <Text style={styles.delayButtonText}>{seconds} sec</Text>
              </Pressable>
            ))}
          </View>

          {isScheduling && <ActivityIndicator style={styles.spinner} color="#4A55A2" />}

          {/* Success / error feedback */}
          {feedback && (
            <View
              style={[
                styles.feedback,
                feedback.kind === 'success' ? styles.feedbackSuccess : styles.feedbackError,
              ]}
              accessibilityRole="alert"
            >
              <Text
                style={
                  feedback.kind === 'success'
                    ? styles.feedbackTextSuccess
                    : styles.feedbackTextError
                }
              >
                {feedback.text}
              </Text>
              {feedback.offerSettings && (
                <Pressable style={styles.settingsButton} onPress={openSettings}>
                  <Text style={styles.settingsButtonText}>Open Settings</Text>
                </Pressable>
              )}
            </View>
          )}

          <Pressable style={styles.cancelButton} onPress={handleCancelAll}>
            <Text style={styles.cancelButtonText}>Cancel all scheduled reminders</Text>
          </Pressable>

          {/* Activity log */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Recent activity</Text>
            {log.length === 0 ? (
              <Text style={styles.logEmpty}>Nothing yet.</Text>
            ) : (
              log.map((line, index) => (
                <Text key={`${index}-${line}`} style={styles.logLine}>
                  {line}
                </Text>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    // SafeAreaView only protects the top edge on iOS, so Android needs padding.
    paddingTop: Platform.OS === 'android' ? NativeStatusBar.currentHeight ?? 0 : 0,
  },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#1B1F3B' },
  subtitle: { fontSize: 14, color: '#777', marginTop: 2, marginBottom: 16 },

  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginBottom: 14 },
  cardHeading: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', marginBottom: 8 },
  instruction: { fontSize: 14, color: '#333', lineHeight: 21 },

  badge: { alignSelf: 'flex-start', borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10, marginBottom: 6 },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#1B1F3B' },
  badgeGranted: { backgroundColor: '#E3F4E8' },
  badgeDenied: { backgroundColor: '#FBEAEA' },
  badgeNeutral: { backgroundColor: '#EEF0FB' },

  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 14, marginBottom: 8 },
  chipRow: { flexDirection: 'row' },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DADCE6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  chipSelected: { backgroundColor: '#4A55A2', borderColor: '#4A55A2' },
  chipText: { color: '#4A55A2', fontWeight: '600', fontSize: 14 },
  chipTextSelected: { color: '#FFFFFF' },

  input: {
    borderWidth: 1,
    borderColor: '#DADCE6',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },

  delayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  delayButton: {
    flex: 1,
    backgroundColor: '#4A55A2',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  delayButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  buttonDisabled: { opacity: 0.5 },
  spinner: { marginTop: 12 },

  feedback: { borderRadius: 10, padding: 14, marginTop: 14 },
  feedbackSuccess: { backgroundColor: '#E3F4E8' },
  feedbackError: { backgroundColor: '#FBEAEA' },
  feedbackTextSuccess: { color: '#1E7B3A', fontSize: 14, lineHeight: 20 },
  feedbackTextError: { color: '#8E2A20', fontSize: 14, lineHeight: 20 },
  settingsButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#C0392B',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  settingsButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },

  cancelButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF0FB',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 14,
    marginBottom: 18,
  },
  cancelButtonText: { color: '#4A55A2', fontWeight: '600', fontSize: 14 },

  logEmpty: { color: '#999', fontSize: 13 },
  logLine: { fontSize: 12, color: '#555', marginBottom: 4 },
});
