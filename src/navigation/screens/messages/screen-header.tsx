import React, {
  useMemo,
  useState,
  useEffect,
} from 'react';
import { TouchableOpacity, View } from 'react-native';
import { MotiView } from 'moti';
import { useNavigation } from '@react-navigation/native';

import {
  useTypingData,
  usePresenceData,
} from 'store/redux/reduxHook';
import SDK from 'lib/mirrorfly-sdk';
import IconButton from 'components/icon-button';
import { getUserLastSeen } from 'lib/utils/date';
import BaseSkeleton from 'components/base-skeleton';
import StyledFastImage from 'components/styled/fast-image';
import ChatOnlineDot from 'components/chat/chat-online-dot';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import TextSecondary from 'components/typography/text-secondary';
import type { RootStackScreenProps } from 'types/navigation';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';


interface Props {
  userId: string;
}

function MessagesScreenHeader({ userId }: Props) {
  const { data, isLoading: profileLoading, error } = useProfileById({
    id: userId,
  });

  const avatarUrl = data?.profile_photo;

  // @ts-ignore
  const userDeleted = error?.response?.data?.error == 'UserNotFound'

  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  
  const typingUsers = useTypingData() || [];
  const precenseData = usePresenceData(userId) || {};
  
  const isTyping = useMemo(() => {
    const typingUser = typingUsers.find((user) => user.fromUserId == userId);
  
    return typingUser && typingUser?.msgType === 'composing';
  }, [typingUsers, userId]);


  const [lastSeenLoading, setLastSeenLoading] = useState(false);
  const [lastSeenSeconds, setLastSeenSeconds] = useState<number | undefined>(undefined);

  const isOnline = useMemo(() => {
    if (typeof lastSeenSeconds === 'undefined' || precenseData?.status === 'unavailable') return false;

    if (precenseData?.status === '') return true;

    return lastSeenSeconds < 60;
  }, [lastSeenSeconds, precenseData?.status]);

  function handleBack() {
    navigation.goBack();
  }

  function handleProfilePress() {
    navigation.navigate('PublicProfile', {
      screen: 'Profile',
      params: {
        id: userId,
      },
    });
  }

  useEffect(() => {
    setLastSeenLoading(true);

    (async () => {
      try {
        const lastSeenRes = await SDK.getLastSeen(`${userId}@alemxlimited-xmpp.mirrorfly.com`);

        if (lastSeenRes && lastSeenRes.statusCode === 200) {
          setLastSeenSeconds(lastSeenRes?.data?.seconds)
       }

      } catch (error) {
        console.log('failed to fetch last seen seconds')
      } finally {
        setLastSeenLoading(false);
      }
    })();
  }, [isTyping, precenseData?.status, userId]);

  return (
    <View className='flex-row items-center bg-primary-bg p-4 relative'>
      <IconButton onPress={handleBack}>
        <ArrowIcon />
      </IconButton>
      <TouchableOpacity
        activeOpacity={0.5}
        onPress={handleProfilePress}
        className='mx-2'
        disabled={profileLoading || userDeleted}
      >
        {!profileLoading && (
          <StyledFastImage
            className='w-10 h-10 rounded-full'
            source={(avatarUrl && !userDeleted) ? { uri: avatarUrl } : require('assets/images/avatard.webp')}
          />
        )}
        {profileLoading && (
          <BaseSkeleton
            className='w-10 h-10 rounded-full'
            radius='round'
          />
        )}
        {!profileLoading && !userDeleted && (
          <ChatOnlineDot isOnline={isOnline} />
        )}
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.5}
        disabled={profileLoading|| userDeleted}
        onPress={handleProfilePress}
      >
        {profileLoading && (
          <>
            <BaseSkeleton
              className='w-24'
              height={14}
            />
            <BaseSkeleton
              className='w-24 mt-1'
              height={10}
            />
          </>
        )}
        {!profileLoading && (
          <>
            <TextPrimary numberOfLines={1} className='top-0.5'>
              {userDeleted ? 'Alemx User' : data?.nickname}
            </TextPrimary>
            <View className='h-5'>
                <MotiView
                  from={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  transition={{
                    duration: 450,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                >
                  <TextSecondary
                    className={`text-xs font-int-medium ${isTyping && 'text-green'}`}
                  >
                    {isTyping ? 'typing...' : (isOnline ? 'online' : lastSeenSeconds ? `last seen ${getUserLastSeen(lastSeenSeconds)}` : '')}
                  </TextSecondary>
                </MotiView>
              </View>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default MessagesScreenHeader;
