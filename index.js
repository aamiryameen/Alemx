import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';

import App from './App';
import { name as appName } from './app.json';
import { initializeMirrorflySdk } from 'services/mirrorfly';
import { handleMirrorBackgroundNotification } from 'lib/utils/fcm-messaging-mf';
import { IS_ANDROID } from 'lib/constants/platform';
import { onChatNotificationBackGround } from 'lib/mirrorfly-utils/notify';

initializeMirrorflySdk();

notifee.onBackgroundEvent(onChatNotificationBackGround);

messaging().setBackgroundMessageHandler(async remoteMessage => {
  if (
    remoteMessage?.data?.chat_type &&
    remoteMessage?.data?.chat_type == 'chat'
  ) {
    if (IS_ANDROID) {
      await handleMirrorBackgroundNotification(remoteMessage);
    }
  }
});

AppRegistry.registerComponent(appName, () => App);
