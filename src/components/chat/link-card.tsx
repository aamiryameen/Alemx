import React, { useEffect, useState } from 'react';
import { View, Linking, TouchableOpacity } from 'react-native';

import MessageSentCaption from './message-sent-caption';
import TextPrimary from 'components/typography/text-primary';
import type { MFChatMessage, MFMessageStatus } from 'types/mf-sdk';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { extractLinkData } from 'lib/utils/post';

import BrokenImage from 'assets/svgs/broken-image.svg';
import { isMedia } from 'lib/utils/is-media';

interface Props {
  item: MFChatMessage;
  isSender: boolean;
  msgStatus: MFMessageStatus;
}

const LinkCard = ({ item, isSender, msgStatus }: Props) => {
  const { createdAt = '', msgBody: { message = '' } = {} } = item;
  const navigation = useNavigation();

  const isLink = message.startsWith('post-share-link');

  const [extractedId, setExtractedId] = useState<string | null>(null);
  const [extractedIcon, setExtractedIcon] = useState<string | null>(null);

  useEffect(() => {
    if (isLink) {
      const { id, icon } = extractLinkData(message);
      setExtractedId(id);
      setExtractedIcon(icon);
    }
  }, [message, isLink]);

  function handleRedirectToViewPost() {
    if (extractedId) {
      navigation.navigate('Post', { postId: extractedId });
    }
  }

  const isValidMedia = extractedIcon ? isMedia(extractedIcon) : false;

  return (
    <View
      className={`px-2.5 py-1 rounded-b-xl
        ${
          isSender
            ? 'bg-[#333968] rounded-tr-sm rounded-tl-xl'
            : 'bg-secondary-bg rounded-tl-sm rounded-tr-xl'
        }
      `}>
      <TouchableOpacity
        onPress={handleRedirectToViewPost}
        disabled={!extractedId}>
        {isValidMedia ? (
          <FastImage
            className='w-[257px] h-[143px] rounded-xl mb-2'
            source={{
              uri: extractedIcon || undefined,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <View className='bg-gray-1 w-[257px] h-[143px] rounded-xl mb-2 justify-center items-center'>
            <BrokenImage />
          </View>
        )}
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
