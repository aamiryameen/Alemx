import React, { useMemo } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';

import Checkbox from 'components/checkbox';
import UserAvatar from 'components/avatar/user';
import Caption from 'components/typography/caption';
import { getNofificationCreatedDate } from 'lib/utils/date';
import type { NotificationType } from 'types/base/Notification';


interface Props {
  selected: boolean;
  notification: NotificationType;
  handleSelectedNotifications: () => void;
}

function Notification({ notification, selected, handleSelectedNotifications }: Props) {
  const notificationDate = useMemo(
    () => getNofificationCreatedDate(notification.updated),
    [notification.created]
  );

  async function handleNotificationNavigate() {
    await Linking.openURL(notification.url);
  }

  return (
    <TouchableOpacity
      onPress={handleNotificationNavigate}
      className='flex-row items-center p-4 border-b border-b-brdr-primary-dm'
    >
      <UserAvatar
        category={notification?.category}
        className='w-12 h-12'
        source={{ uri: notification.profile_photo }}
      />
      <View className='flex-1 ml-3'>
        <View className='flex-row items-center'>
          <Caption numberOfLines={1} className='text-white font-int-bold mr-1'>
            {notification.nickname}
          </Caption>
          <Caption numberOfLines={1}>
            {notification.raw_body}
          </Caption>
        </View>
        <Caption className='text-[11px] leading-4'>
          {notificationDate}
        </Caption>
      </View>
      <Checkbox
        checked={selected}
        onPress={handleSelectedNotifications}
      />
    </TouchableOpacity>
  );
}


export default Notification;
