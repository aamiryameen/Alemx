import { Linking, PermissionsAndroid } from 'react-native';
import { getApiLevel } from 'react-native-device-info';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';

export async function requestNotificationPermission() {
  if (IS_IOS) {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    return enabled;
  }

  if (IS_ANDROID) {
    const apiLevel = await getApiLevel();

    if (apiLevel < 32) return true;

    const res = await PermissionsAndroid.request(
      // @ts-ignore
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );

    return res === 'granted';
  }

  return false;
}

export async function getFCMToken() {
  const fcmToken = await messaging().getToken();

  return fcmToken;
}

// export function listenForegroundNotifications() {
//   messaging().onMessage(async remoteMessage => {
//     await notifee.requestPermission();

//     const channelId = await notifee.createChannel({
//       id: 'default',
//       name: 'Default Channel'
//     });

//     await notifee.displayNotification({
//       title: remoteMessage.notification?.title,
//       body: remoteMessage.notification?.body,
//       android: {
//         channelId,
//         importance: AndroidImportance.HIGH,
//         colorized: true,
//         pressAction: {
//           id: 'default'
//         },
//         smallIcon: 'ic_small_icon'
//       }
//     });

//     notifee.onForegroundEvent(({ type, detail }) => {
//       if (type === EventType.PRESS) {
//         const url = remoteMessage.data?.url;

//         if (url && typeof url === 'string') {
//           console.log('Opening deep link:', url);
//           Linking.openURL(url);
//         }
//       }
//     });
//   });
// }

export function listenForegroundNotifications() {
  messaging().onMessage(async remoteMessage => {
    await notifee.requestPermission();

    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel'
    });

    await notifee.displayNotification({
      title: remoteMessage.notification?.title,
      body: remoteMessage.notification?.body,
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        colorized: true,
        pressAction: {
          id: 'default'
        },
        smallIcon: 'ic_small_icon'
      }
    });

    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        const url = remoteMessage.data?.url;

        if (url && typeof url === 'string') {
          Linking.openURL(url);
        }
      }
    });
  });
}

// Listen for FCM token refresh
export function listenForTokenRefresh(onTokenRefresh: (token: string) => void) {
  return messaging().onTokenRefresh(async (token) => {
    console.log('FCM Token refreshed:', token);
    onTokenRefresh(token);
  });
}
