import { AppState, Linking } from 'react-native';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  AndroidVisibility,
  EventDetail,
  EventType
} from '@notifee/react-native';

import { BASE_APP_URL_SCHEME } from '@env';
import { getUserIdFromJid, isActiveChat } from 'lib/utils/chat';
import { APP_LINKS } from 'lib/linking';
import { navigationRef } from 'lib/utils/navigation';
// import _BackgroundTimer from 'react-native-background-timer';

// @ts-ignore
let ids = [];
let notifyObj = {};

export async function displayRemoteNotificationAsync({
  id,
  date,
  title,
  body,
  jid,
  importance
}: {
  id: string;
  date: number;
  title: string;
  body: string;
  jid: string;
  importance: AndroidImportance;
}) {
  const channelIds = {
    channelId: 'Incoming Message'
  };

  let channelId = {
    id: channelIds.channelId,
    name: channelIds.channelId,
    importance,
    visibility: AndroidVisibility.PUBLIC
  };

  let channelIdData = await notifee.createChannel(channelId);

  const isSticker = body?.startsWith('stck/');
  const isSharedPostLink = body?.startsWith('post-share-link');
  const isSharedReelLink = body?.startsWith('reel-share-link');

  let messageBody = (() => {
    switch (true) {
      case isSticker:
        return 'Sent sticker';
      case isSharedPostLink:
        return 'Shared a link to post';
      case isSharedReelLink:
        return 'Shared a link to reel';
      default:
        return body;
    }
  })();

  let notification = {
    id: id,
    title: title,
    body: messageBody,
    data: {
      fromUserJID: jid
    },
    android: {
      channelId: channelIdData,
      timestamp: date,
      smallIcon: 'ic_small_icon',
      importance,
      pressAction: {
        id: 'default',
        launchActivity: 'default'
      },
      ...(isSticker
        ? {
            style: {
              type: AndroidStyle.BIGTEXT,
              text: 'Sent sticker'
            },
            largeIcon: body?.split('stck/')?.[1]
          }
        : {})
    },
    ios: {
      foregroundPresentationOptions: {
        alert: true,
        badge: true,
        sound: true
      },
      ...(isSticker
        ? {
            attachments: [
              {
                url: body?.split('stck/')?.[1]
              }
            ]
          }
        : {})
    }
  };

  await notifee.displayNotification(notification);
}

export const pushNotify = async (
  msgId: string,
  title: string,
  body: string,
  sent_from: string,
  onForGround: boolean
) => {
  const date = Date.now();
  const dateStr = date.toString();
  const id = dateStr.substring(dateStr.length - 1, 7);
  const isActive = isActiveChat(sent_from);

  if (isActive || AppState.currentState === 'background') {
    notifyObj = {
      ...notifyObj,
      [msgId]: { id, date, title, sent_from, onForGround }
    };

    // @ts-ignore
    ids.push(notifyObj?.[msgId]?.id);

    await displayRemoteNotificationAsync({
      id,
      date,
      title,
      body,
      jid: sent_from,
      importance: AndroidImportance.HIGH
    });
  }

  notifee.onForegroundEvent(onChatNotificationForeground);
};

export const onChatNotificationForeground = async ({
  type,
  detail
}: {
  type: EventType;
  detail: EventDetail;
}) => {
  if (type === EventType.PRESS) {
    const {
      // @ts-ignore
      notification: { data: { fromUserJID = '', from_user = '' } = '' }
    } = detail;

    // const canOpen = await Linking.canOpenURL(push_url);

    // if (canOpen) {
    //   await Linking.openURL(push_url);
    // }

    navigationRef.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: {
        screen: 'Messages',
        params: {
          chatUser: fromUserJID || from_user,
          userId: getUserIdFromJid(fromUserJID) || ''
        }
      }
    });
  }
};

export const onChatNotificationBackGround = async ({
  type,
  detail
}: {
  type: EventType;
  detail: EventDetail;
}) => {
  if (type === EventType.PRESS) {
    const {
      // @ts-ignore
      notification: { data: { fromUserJID = '', from_user = '' } = '' }
    } = detail;

    const jid = fromUserJID || from_user;
    const userId = jid?.split?.('@')?.[0];
    const push_url = `${BASE_APP_URL_SCHEME}${APP_LINKS.messages}${userId}`;

    const canOpen = await Linking.canOpenURL(push_url);

    if (canOpen) {
      await Linking.openURL(push_url);
    }

    // const { statusCode, data = {} } = await SDK.getUserProfile(getUserIdFromJid(fromUserJID || from_user));
    // if (statusCode === 200) {

    //    const { userId = '' } = data;
    //    store.dispatch(setRoasterData({ userId, ...data }));
    // }
  }
};
