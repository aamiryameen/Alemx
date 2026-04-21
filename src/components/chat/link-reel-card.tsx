import React, { useEffect, useRef, useState } from 'react';
import { View, Linking, TouchableOpacity, Text } from 'react-native';

import MessageSentCaption from './message-sent-caption';
import TextPrimary from 'components/typography/text-primary';
import type { MFChatMessage, MFMessageStatus } from 'types/mf-sdk';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { extractReelLinkData } from 'lib/utils/post';

import BrokenImage from 'assets/svgs/broken-image.svg';
import { isMedia } from 'lib/utils/is-media';
import Video from 'react-native-video';
import { ReelsStackScreenProps } from 'types/navigation';

interface Props {
  item: MFChatMessage;
  isSender: boolean;
  msgStatus: MFMessageStatus;
}

function LinkReelCard({ item, isSender, msgStatus }: Props) {
  const { createdAt = '', msgBody: { message = '' } = {} } = item;
  const navigation =
    useNavigation<ReelsStackScreenProps<'ReelView'>['navigation']>();
  const videoPlayerRef = useRef<any>(null);
  const isLink = message.startsWith('reel-share-link');

  const [extractedId, setExtractedId] = useState<string | null>(null);
  const [extractedIcon, setExtractedIcon] = useState<string | null>(null);
  const [extractedMessage, setExtractedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isLink) {
      const {
        reelId,
        iconReel,
        message: messageReel
      } = extractReelLinkData(message);
      setExtractedId(reelId);
      setExtractedIcon(iconReel);
      setExtractedMessage(messageReel);
    }
  }, [message, isLink]);

  function handleRedirectToViewPost() {
    if (extractedId) {
      navigation.navigate('ReelsStack', {
        screen: 'ReelView',
        params: { reelId: extractedId }
      });
    }
  }

  const isValidMedia = extractedIcon ? isMedia(extractedIcon) : false;

  function renderReelContent(url: string) {
    if (!url) return null;

    const isVideo =
      url.endsWith('.mp4') || url.endsWith('.mov') || url.endsWith('.avi');

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri: url }}
        className='w-full h-full'
        resizeMode='cover'
        paused
        onError={error => console.error('Video error:', error)}
        volume={1.0}
      />
    ) : (
      <FastImage
        className='object-cover'
        style={{
          width: '100%',
          height: '100%'
        }}
        source={{
          uri: url,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );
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
      <TouchableOpacity
        onPress={handleRedirectToViewPost}
        disabled={!extractedId}
        className={`w-[257px] ${isValidMedia ? 'h-[350px]' : 'h-[143px]'}`}>
        {isValidMedia ? (
          <View className='rounded-xl mb-2 overflow-hidden'>
            {renderReelContent(extractedIcon || '')}
          </View>
        ) : (
          <View className='bg-gray-1 w-[257px] h-[143px] rounded-xl mb-2 justify-center items-center'>
            <BrokenImage />
          </View>
        )}
      </TouchableOpacity>
      {extractedMessage && (
        <TextPrimary className='text-sm'>{extractedMessage}</TextPrimary>
      )}
      <MessageSentCaption
        msgStatus={msgStatus}
        isSender={isSender}
        createdAt={createdAt}
      />
    </View>
  );
}

export default LinkReelCard;
