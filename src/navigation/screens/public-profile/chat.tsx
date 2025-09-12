import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import UserChatSvg from '../../../../assets/svgs/user-mesaage.svg';

import SDK from 'lib/mirrorfly-sdk';
import type { RootStackScreenProps } from 'types/navigation';
import { getSettingsMessageByUserId } from 'services/user';

interface Props {
  userId: string;
  isMessageAllowed: boolean;
  messageBtnText: string;
}

function PublicProfileChatButton({ userId, isMessageAllowed, messageBtnText }: Props) {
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
          messageBtnText: messageBtnText
        }
      }
    });
  }

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className={`rounded-xl bg-red-11 justify-center flex-row gap-2 items-center ${
          messageBtnText !== 'Priority Message' 
          ? 'pl-5 pr-5 py-1 pb-4' 
          : 'pl-2 pr-3 py-1 pb-4'
        }`}>
         {messageBtnText !== 'Priority Message' && <UserChatSvg />}
        <Text className='font-int-regular text-[13px] font-normal text-lm-primary'>
          {messageBtnText}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileChatButton;
