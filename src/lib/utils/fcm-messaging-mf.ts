import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import SDK from 'lib/mirrorfly-sdk';
import { displayRemoteNotificationAsync, onChatNotificationBackGround } from 'lib/mirrorfly-utils/notify';
import store from 'store/redux/store';
import { addRecentChatItem } from 'store/redux/recentChatDataSlice';
import { addChatMessageItem } from 'store/redux/chatMessageDataSlice';


export async function handleMirrorBackgroundNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage) {
  const date = Date.now();
  const dateStr = date.toString();
  const id = dateStr.substring(dateStr.length - 1, 7);

  const { data } = await SDK.getNotificationData(remoteMessage)

  if (data?.type === 'receiveMessage') {
    store.dispatch(addRecentChatItem(data));
    store.dispatch(addChatMessageItem(data));
  }

  const sent_from = data?.fromUserJid;
  const msgId = data?.msgId;
  const title = data?.profileDetails?.nickName;
  const message = data?.msgBody?.message;

  // if (isActiveChat(sent_from) || AppState.currentState === 'background') {
  //   notifyObj = {
  //      ...notifyObj,
  //      [msgId]: { id, date, title, sent_from, },
  //   };

  //   displayRemoteNotification(id, date, title, body, sent_from, AndroidImportance.HIGH);
  //   ids.push(notifyObj[msgId].id);
  //   if (AppState.currentState === 'active') {
  //       notifee.cancelDisplayedNotifications(Object.values(ids));
  //      clearNotifyTimer();
  //      notificationTimer = _BackgroundTimer.setTimeout(() => {
  //         notifee.cancelDisplayedNotifications(Object.values(ids));
  //         ids = [];
  //         notifyObj = {};
  //      }, 5000);
  //   }
  // }

  

  await displayRemoteNotificationAsync({
    body: message,
    title,
    id,
    date,
    jid: sent_from,
    importance: AndroidImportance.HIGH,
  });

  notifee.onBackgroundEvent(onChatNotificationBackGround);
}
