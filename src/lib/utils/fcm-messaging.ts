import { Linking, PermissionsAndroid } from 'react-native';
import { getApiLevel } from 'react-native-device-info';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';

import { navigationRef } from './navigation';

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

          if (url.startsWith('alemx://posts/')) {
            const splittedUrl = url.split('/');
            const postId = splittedUrl[splittedUrl.length - 1];

            navigationRef.navigate('Post', { postId: postId as string });
          }
        }
      }
    });
  });
}
