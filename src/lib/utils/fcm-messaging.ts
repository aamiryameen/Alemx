import { Platform, PermissionsAndroid } from 'react-native';
import { getApiLevel } from 'react-native-device-info';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';


export async function requestNotificationPermission() {
  let enabled = false;

  if (Platform.OS === 'ios') {
    const authStatus = await messaging().requestPermission();

    enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  }
    
  if (Platform.OS === 'android') {
    const apiLevel = await getApiLevel();

    if (apiLevel > 32) {
      const res = await PermissionsAndroid.request(
        // @ts-ignore
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
  
      enabled = res === PermissionsAndroid.RESULTS.granted;
    } else {
      enabled = true;
    }
  }

  return enabled;
}

export async function getFCMToken() {
  const fcmToken = await messaging().getToken();
  
  return fcmToken;
}

export function listenForegroundNotifications() {
  messaging().onMessage(async remoteMessage => {
    await notifee.requestPermission();
    
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
    });
    
    await notifee.displayNotification({
      title: remoteMessage.notification?.title,
      body: remoteMessage.notification?.body,
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        colorized: true,
        pressAction: {
          id: 'default',
        },
      },
    });
  });
}
