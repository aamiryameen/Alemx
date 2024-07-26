import React, { useMemo } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';

import { COLORS } from 'lib/colors';
import Avatar from 'components/avatar';
import Caption from 'components/typography/caption';
import { getNofificationCreatedDate } from 'lib/utils/date';
import type { NotificationType } from 'types/base/Notification';
import CheckIcon from 'assets/svgs/check-small.svg';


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

  const checked = useMemo(() => {
    return selected || notification.read;
  }, [selected, notification]);

  async function handleNotificationNavigate() {
    await Linking.openURL(notification.url);
  }

  function handleCheckPress() {
    if (notification.read) return;

    handleSelectedNotifications();
  }

  return (
    <TouchableOpacity
      onPress={handleNotificationNavigate}
      className='flex-row items-center p-4 border-b border-b-brdr-primary-dm'
    >
      <Avatar
        circleType='default'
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
      <TouchableOpacity
        onPress={handleCheckPress}
        hitSlop={15}
        disabled={notification.read}
        className={`
          w-5 h-5 items-center justify-center border-2 border-brdr-primary-lm mr-1.5
          ${checked && 'bg-red border-red'}
        `}
      >
        {checked && (
          <CheckIcon
            width={16}
            height={16}
            fill={COLORS.black}
          />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}


export default Notification;
