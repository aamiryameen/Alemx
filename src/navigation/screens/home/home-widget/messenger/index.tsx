import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import RecentChat from 'navigation/screens/chats/recent-chat';

import useUser from 'store/user';
import { fetchRecentChats } from 'lib/mirrorfly-utils';
import { useRecentChatData } from 'store/redux/reduxHook';
import LoadingIndicator from 'components/loading-indicator';
import TextPrimary from 'components/typography/text-primary';
import type { MFRecentChat } from 'types/mf-sdk';


function MessengerWidget() {
  const user = useUser(state => state.user);
  const recentChatData = useRecentChatData() || [];
  const [isFetchingRecentChats, setIsFetchingRecentChats] = useState(false);
  const [dataIsFetched, setDataIsFetched] = useState(false);

  const filteredRecentChatData = useMemo(() => {
    const uniqueChatData = Array.from(
      new Map(recentChatData.map(item => [item.userJid, item])).values()
    );

    return uniqueChatData;
  }, [recentChatData]);

  async function initGetChats() {
    try {
      await fetchRecentChats();

      setDataIsFetched(true);
    } catch (error) {
      console.log(error);
    } finally {
      setIsFetchingRecentChats(false);
    }
  }

  const renderRecentChat = useCallback(({ item }: { item: MFRecentChat }) => {
    const splittedUserIds = item.metadata?.userIds?.split('-u-');

    const lastIsFromMe = user?.user_id == splittedUserIds?.[0];

    const splittedImages = item?.metadata?.images?.split('-p-');
    const splittedNickNames = item?.metadata?.nickNames?.split('-n-');

    return (
      <RecentChat
        date={item.createdAt}
        message={item.msgBody?.message || ''}
        chatUser={item.fromUserJid}
        timestamp={item.timestamp}
        selectedUserId={item.fromUserId}
        className='px-0'
        isHomeScreen
        nickName={lastIsFromMe ? splittedNickNames?.[1]! : splittedNickNames?.[0]!}
        image={lastIsFromMe ? splittedImages?.[1]!: splittedImages?.[0]!}
        lastIsFromMe={lastIsFromMe}
        msgStatus={item.msgStatus}
        type={item.msgBody.message_type}
      />
    )
  }, [filteredRecentChatData, user?.user_id]);

  useEffect(() => {
    if ((filteredRecentChatData && filteredRecentChatData.length > 0) || dataIsFetched) return;

    setIsFetchingRecentChats(true);

    const timeout = setTimeout(() => {
      initGetChats();
    }, 3000);

    return () => clearTimeout(timeout);
  }, [filteredRecentChatData, dataIsFetched]);

  return (
    <>
      {isFetchingRecentChats && <LoadingIndicator />}
      {!isFetchingRecentChats && (
        <FlashList
          data={filteredRecentChatData?.slice(0, 5)}
          renderItem={renderRecentChat}
          extraData={filteredRecentChatData}
          bounces={false}
          showsVerticalScrollIndicator={false}
          estimatedItemSize={63}
          ItemSeparatorComponent={() => <View className='w-full h-2' />}
        />
      )}
      {!isFetchingRecentChats && filteredRecentChatData.length === 0 && (
        <View className='flex-1'>
          <TextPrimary className='text-center'>
            No chat yet.
          </TextPrimary>
        </View>
      )}
    </>
  );
}

export default MessengerWidget;
