import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import SDK from 'lib/mirrorfly-sdk';
import type { RootStackScreenProps } from 'types/navigation';


interface Props {
  userId: string;
}

function PublicProfileChatButton({ userId }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'PublicProfile'>['navigation']>();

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
        },
      },
    });
  }

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className='rounded-lg justify-center items-center h-12 border border-red-2 flex-1 ml-4'
      >
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          MESSAGE
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileChatButton;
