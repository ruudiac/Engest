import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Show the reminder even if the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const MESSAGES = [
  { title: 'Kratt igatseb sind!', body: 'Kratt misses you. 5 minutes of Estonian today?' },
  { title: 'Kratt vajab tööd!',   body: 'A kratt without work gets into trouble. Give him a lesson!' },
  { title: 'Tere jälle!',         body: 'Your daily Estonian is waiting.' },
];

// Asks permission once, then schedules one reminder every day at hour:minute
export async function scheduleDailyReminder(hour = 18, minute = 0) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', {
      name: 'Daily reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync(); // never schedule twice
  const m = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
  await Notifications.scheduleNotificationAsync({
    content: { title: m.title, body: m.body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
  });
  return true;
}