import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TouchableOpacityProps
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import SDK from 'lib/mirrorfly-sdk';
import FadedView from 'components/moti/faded-view';
import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';
import ChatOnlineDot from 'components/chat/chat-online-dot';
import { getFormattedRecentChatDate } from 'lib/utils/date';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { usePresenceData, useTypingData } from 'store/redux/reduxHook';
import { getMessageStatusIcon } from 'lib/constants/chat/message-status';
import type { MessageType, MFMessageStatus } from 'types/mf-sdk';
import type { ChatsStackScreenProps } from 'types/navigation';

interface Props extends TouchableOpacityProps {
  type: MessageType;
  date: string;
  message: string;
  chatUser: string;
  timestamp: number;
  selectedUserId: string;
  isHomeScreen?: boolean;
  image: string;
  nickName: string;
  lastIsFromMe: boolean;
  seen?: boolean;
  msgStatus: MFMessageStatus;
}

function RecentChat({
  type,
  date,
  message,
  className,
  chatUser,
  timestamp,
  selectedUserId,
  isHomeScreen = false,
  image,
  nickName,
  lastIsFromMe,
  msgStatus,
  ...rest
}: Props) {
  const isSticker = message?.includes('stck/');
  const isSharedPostLink = message?.startsWith('post-share-link');
  const isSharedReelLink = message?.startsWith('reel-share-link');
  const navigation =
    useNavigation<ChatsStackScreenProps<'Chats'>['navigation']>();

  const [lastSeenLoading, setLastSeenLoading] = useState(false);
  const [lastSeenSeconds, setLastSeenSeconds] = useState<number | undefined>(
    undefined
  );

  const typingUsers = useTypingData() || [];
  const precenseData = usePresenceData(selectedUserId) || {};

  const isTyping = useMemo(() => {
    const typingUser = typingUsers.find(
      user => user.fromUserId == selectedUserId
    );

    return typingUser && typingUser?.msgType === 'composing';
  }, [typingUsers, selectedUserId]);

  const isOnline = useMemo(() => {
    if (
      typeof lastSeenSeconds === 'undefined' ||
      precenseData?.status === 'unavailable'
    )
      return false;

    if (precenseData?.status === '') return true;

    return lastSeenSeconds < 120;
  }, [lastSeenSeconds, precenseData?.status]);

  function handleNavigate() {
    if (isHomeScreen) {
      // @ts-ignore
      navigation.navigate('ChatsStack', {
        screen: 'Messages',
        params: {
          userId: selectedUserId,
          chatUser,
          timestamp
        }
      });
    } else {
      navigation.navigate('Messages', {
        userId: selectedUserId,
        chatUser,
        timestamp
      });
    }
  }

  function getMessageText() {
    switch (true) {
      case isSticker:
        return 'Sent sticker';
      case isSharedPostLink:
        return 'Shared a link to post';
      case isSharedReelLink:
        return 'Shared a link to reel';
      case type === 'audio':
        return 'Sent voice message';
      default:
        return message;
    }
  }

  useEffect(() => {
    setLastSeenLoading(true);

    (async () => {
      try {
        const lastSeenRes = await SDK.getLastSeen(
          `${selectedUserId}@alemxlimited-xmpp.mirrorfly.com`
        );

        if (lastSeenRes && lastSeenRes.statusCode === 200) {
          setLastSeenSeconds(lastSeenRes?.data?.seconds);
        }
      } catch (error) {
        console.log('failed to fetch last seen seconds');
      } finally {
        setLastSeenLoading(false);
      }
    })();
  }, [isTyping, precenseData?.status, selectedUserId]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handleNavigate}
      className={`
        bg-secondary-bg py-3 px-3 rounded-md
        ${className}
      `}
      {...rest}>
      <FadedView className='flex-row gap-2'>
        <View className='relative'>
          <StyledFastImage
            className='w-10 h-10 rounded-full'
            source={
              image ? { uri: image } : require('assets/images/avatard.webp')
            }
          />
          <ChatOnlineDot isOnline={isOnline} />
        </View>
        <View className='flex-1'>
          <TextPrimary
            numberOfLines={1}
            className='text-sm font-int-semibold mb-0.5'>
            {nickName}
          </TextPrimary>
          <TextSecondary
            numberOfLines={1}
            className={`text-xs text-txt-dm-primary font-int-regular ${
              isTyping && 'text-[#00AB6D] font-int-semibold'
            }`}>
            {isTyping && 'typing...'}
            {!isTyping && (
              <>
                {lastIsFromMe && <Text className='font-int-medium'>You: </Text>}
                {getMessageText()}
              </>
            )}
          </TextSecondary>
        </View>
        <View className='items-end'>
          <Caption className='text-[10px] text-txt-dm-primary mb-1'>
            {getFormattedRecentChatDate(timestamp)}
          </Caption>
          {lastIsFromMe && getMessageStatusIcon(msgStatus)}
        </View>
      </FadedView>
    </TouchableOpacity>
  );
}

export default RecentChat;
