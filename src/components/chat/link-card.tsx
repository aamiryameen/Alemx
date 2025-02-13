import React from 'react';
import { View, Linking, TouchableOpacity } from 'react-native';

import MessageSentCaption from './message-sent-caption';
import TextPrimary from 'components/typography/text-primary';
import type { MFChatMessage, MFMessageStatus } from 'types/mf-sdk';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';

interface Props {
  item: MFChatMessage;
  isSender: boolean;
  msgStatus: MFMessageStatus;
}

const LinkCard = ({ item, isSender, msgStatus }: Props) => {
  const { createdAt = '', msgBody: { message = '' } = {} } = item;
  const navigation = useNavigation();

  const isLink = item?.msgBody?.message?.startsWith('post-share-link');

  let extractedId: string | null = null;
  let extractedIcon: string | null = null;

  if (isLink) {
    try {
      const jsonString = item.msgBody.message.replace('post-share-link', '');
      const parsedData = JSON.parse(jsonString.trim());

      extractedId = parsedData.id || null;
      extractedIcon = parsedData.icon || null;
    } catch (error) {
      console.error('Error parse json:', error);
    }
  }

  function handleRedirectToViewPost() {
    navigation.navigate('ViewPost', {
      postId: extractedId as string
    });
  }

  return (
    <View
      className={`px-2.5 py-1 rounded-b-xl
        ${
          isSender
            ? 'bg-[#333968] rounded-tr-sm rounded-tl-xl'
            : 'bg-secondary-bg rounded-tl-sm rounded-tr-xl'
        }
      `}>
      <TouchableOpacity onPress={handleRedirectToViewPost}>
        <FastImage
          className='w-[257px] h-[143px] rounded-xl mb-2'
          source={{
            uri: extractedIcon as string,
            priority: FastImage.priority.normal
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      </TouchableOpacity>
      <MessageSentCaption
        msgStatus={msgStatus}
        isSender={isSender}
        createdAt={createdAt}
      />
    </View>
  );
};

export default LinkCard;
