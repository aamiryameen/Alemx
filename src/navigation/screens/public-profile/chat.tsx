import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import SDK from 'lib/mirrorfly-sdk';
import type { RootStackScreenProps } from 'types/navigation';
import { getSettingsMessageByUserId } from 'services/user';

interface Props {
  userId: string;
}

function PublicProfileChatButton({ userId }: Props) {
  const navigation =
    useNavigation<RootStackScreenProps<'PublicProfile'>['navigation']>();
  const [settingsMessage, setSettingsMessage] = useState<{
    message_price: number | null;
    reply_price: number | null;
  }>({
    message_price: null,
    reply_price: null
  });
  const fetchSettingsMessage = async () => {
    try {
      const { data } = await getSettingsMessageByUserId(userId);
      setSettingsMessage(prev => ({
        ...prev,
        message_price: Math.floor(data.message_price) || null,
        reply_price: Math.floor(data.reply_price) || null
      }));
    } catch (error) {
      setSettingsMessage(prev => ({
        ...prev,
        message_price: null,
        reply_price: null
      }));
      console.log('Error', error);
    }
  };
  useEffect(() => {
    fetchSettingsMessage();
  }, []);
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
          {settingsMessage?.message_price > 0 ? 'PRIVATE MESSAGE' : 'MESSAGE'}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileChatButton;
