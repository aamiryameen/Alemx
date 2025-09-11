import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import UserChatSvg from '../../../../assets/svgs/user-mesaage.svg';

import SDK from 'lib/mirrorfly-sdk';
import type { RootStackScreenProps } from 'types/navigation';
import { getSettingsMessageByUserId } from 'services/user';

interface Props {
  userId: string;
  settingsMessage: {
    message_price: number | null;
    reply_price: number | null;
  };
}

function PublicProfileChatButton({ userId, settingsMessage }: Props) {
  const navigation =
    useNavigation<RootStackScreenProps<'PublicProfile'>['navigation']>();

  function handlePress() {
    const userJidData = SDK.getJid(userId);

    const userJid = userJidData?.userJid || '';

    navigation.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: {
        screen: 'Messages',
        params: {
          userId,
          chatUser: userJid,
          settingsMessage: settingsMessage
        }
      }
    });
  }

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className=' rounded-2xl  bg-red-11 justify-center  flex-row gap-2  items-center px-6  py-1 pb-3'>
         {settingsMessage?.message_price <= 0 && <UserChatSvg />}
        <Text className='font-int-regular text-[13px] font-normal text-lm-primary'>
          {settingsMessage?.message_price > 0 ? 'Priotity Message' : 'Message'}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileChatButton;
