// data/categories.ts
// The reminder types the user can pick. Each one sets the notification
// title and offers an example message.

export interface ReminderCategory {
  id: string;
  label: string; // text on the button
  title: string; // notification title
  exampleMessage: string; // suggested notification body
}

export const CATEGORIES: ReminderCategory[] = [
  {
    id: 'school',
    label: 'School',
    title: 'School Reminder',
    exampleMessage: 'Time to review your notes before the midterm.',
  },
  {
    id: 'sports',
    label: 'Sports',
    title: 'Practice Reminder',
    exampleMessage: 'Pack your gear. Practice starts soon!',
  },
  {
    id: 'personal',
    label: 'Personal',
    title: 'Personal Reminder',
    exampleMessage: 'Call your family this evening.',
  },
];

// The delays offered by the scheduling buttons, in seconds.
export const DELAY_OPTIONS: number[] = [5, 15, 30];
