import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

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
        className='rounded-lg justify-center items-center h-12 border border-red-2 flex-1 ml-4'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          {settingsMessage?.message_price > 0 ? 'PRIORITY MESSAGE' : 'MESSAGE'}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileChatButton;
