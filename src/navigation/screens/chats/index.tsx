import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { useRecentChatData } from 'store/redux/reduxHook';
import {
  fetchRecentChats,
  getHasNextRecentChatPage
} from 'lib/mirrorfly-utils';
import useUser from 'store/user';
import RecentChat from './recent-chat';
import ChatsUsersSearch from './users-search';
import SearchBar from 'components/ui/search-bar';
import ScreenHeader from 'components/screen-header';
import LoadingIndicator from 'components/loading-indicator';
import type { MFRecentChat } from 'types/mf-sdk';

function ChatsScreen() {
  const user = useUser(state => state.user);
  const [searchText, setSearchText] = useState('');
  const recentChatData = useRecentChatData() || [];
  const [isFetchingRecentChats, setIsFetchingRecentChats] = useState(false);

  const filteredRecentChatData = useMemo(() => {
    const uniqueChatData = Array.from(
      new Map(recentChatData.map(item => [item.userJid, item])).values()
    );

    return uniqueChatData;
  }, [recentChatData]);

  const renderRecentChat = useCallback(
    ({ item }: { item: MFRecentChat }) => {
      const splittedUserIds = item.metadata?.userIds?.split('-u-');

      const lastIsFromMe = user?.user_id == splittedUserIds?.[0];

      const splittedImages = item?.metadata?.images?.split('-p-');
      const splittedNickNames = item?.metadata?.nickNames?.split('-n-');
      const message = item.msgBody?.message?.startsWith('post-share-link')
        ? 'Link to post'
        : item.msgBody?.message || '';

      return (
        <RecentChat
          date={item.createdAt}
          message={message}
          chatUser={item.fromUserJid}
          timestamp={item.timestamp}
          selectedUserId={item.fromUserId}
          nickName={
            lastIsFromMe ? splittedNickNames?.[1]! : splittedNickNames?.[0]!
          }
          image={lastIsFromMe ? splittedImages?.[1]! : splittedImages?.[0]!}
          lastIsFromMe={lastIsFromMe}
          msgStatus={item.msgStatus}
          type={item.msgBody.message_type}
        />
      );
    },
    [filteredRecentChatData, user?.user_id]
  );

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  async function initGetChats() {
    if (!searchText && getHasNextRecentChatPage()) {
      await fetchRecentChats();
      setIsFetchingRecentChats(false);
    }
  }

  useEffect(() => {
    initGetChats();
  }, [user?.user_id]);

  return (
    <View className='flex-1'>
      <ScreenHeader title='Messages' />
      <ScrollView
        className='flex-1'
        bounces={false}
        showsVerticalScrollIndicator={false}>
        <View className='mx-3'>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
          />
        </View>
        <View className='mt-5 mb-5'>
          {isFetchingRecentChats && <LoadingIndicator />}
          {!isFetchingRecentChats && (
            <>
              {!searchText && (
                <View className='flex-1 min-w-[2px] min-h-[2px] mx-3'>
                  <FlashList
                    data={filteredRecentChatData}
                    renderItem={renderRecentChat}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    estimatedItemSize={63}
                    ItemSeparatorComponent={() => (
                      <View className='w-full h-2' />
                    )}
                  />
                </View>
              )}
              {searchText && <ChatsUsersSearch searchText={searchText} />}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export default ChatsScreen;
