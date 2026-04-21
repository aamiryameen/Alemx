import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { View, Platform, FlatList, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchMessagesFromSDK } from 'lib/mirrorfly-utils';
import CHAT_CONFIG from 'lib/chat/config';
import { getUserIdFromJid } from 'lib/utils/chat';
import MessagesScreenHeader from './screen-header';
import ChatInput from 'components/chat/chat-input';
import { modifyAsSectionData } from 'lib/utils/date';
import ChatMessage from 'components/chat/chat-message';
import MessageDateDivider from './message-date-divider';
import { useChatMessages } from 'store/redux/reduxHook';
import { ChatsStackScreenProps } from 'types/navigation';
import LoadingIndicator from 'components/loading-indicator';
import useProfileById from 'services/user/use-profile-by-id';
import TextPrimary from 'components/typography/text-primary';
import type { MFChatMessage } from 'types/mf-sdk';

export let currentChatUser = '';

function MessagesScreen({ route }: ChatsStackScreenProps<'Messages'>) {
  const { userId } = route.params;
  const { settingsMessage } = route.params;
  const chatUser = `${userId}@alemxlimited-xmpp.mirrorfly.com`;
  currentChatUser = chatUser;
  console.log('settingsMessage', settingsMessage);
  const { isLoading, error, data } = useProfileById({
    id: userId
  });

  // @ts-ignore
  const userDeleted = error?.response?.data?.error === 'UserNotFound';

  const [chatLoading, setChatLoading] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [fetchingNextPage, setFetchingNextPage] = useState(false);
  const chatMessages = useChatMessages(getUserIdFromJid(chatUser)) || [];

  const messages = useMemo(() => {
    const uniqueMessages = Array.from(
      new Map(chatMessages.map(item => [item.msgId, item])).values()
    );

    const modifiedMessages = modifyAsSectionData(uniqueMessages);

    return modifiedMessages;
  }, [chatMessages]);

  const renderItem = useCallback(
    ({ item }: { item: string | MFChatMessage }) => {
      if (typeof item === 'string') {
        return <MessageDateDivider date={item} />;
      } else {
        return <ChatMessage chatUser={chatUser} item={item} />;
      }
    },
    [messages, chatUser]
  );

  async function initFunc() {
    try {
      const data: MFChatMessage[] = await fetchMessagesFromSDK(chatUser);

      if (data.length == CHAT_CONFIG.chatMessagesSizePerPage) {
        setHasNextPage(true);
      } else {
        setHasNextPage(false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleLoadMore() {
    if (chatLoading || fetchingNextPage || !hasNextPage) return;

    setFetchingNextPage(true);

    try {
      const data = await fetchMessagesFromSDK(chatUser, true);

      if (data.length == CHAT_CONFIG.chatMessagesSizePerPage) {
        setHasNextPage(true);
      } else {
        setHasNextPage(false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setFetchingNextPage(false);
    }
  }

  useEffect(() => {
    initFunc();
  }, [chatUser]);

  return (
    <SafeAreaView className='flex-1'>
      <KeyboardAvoidingView
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : undefined}
        className='flex-1'
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <MessagesScreenHeader userId={userId} />
        {(chatLoading || isLoading || fetchingNextPage) && <LoadingIndicator />}
        <View className='flex-1'>
          {!chatLoading && !isLoading && messages && (
            <FlatList
              keyboardShouldPersistTaps='always'
              // estimatedItemSize={59}
              data={messages}
              bounces={false}
              // getItemType={(item) => typeof item === 'string' ? 'sectionHeader' : 'row'}
              inverted={true}
              renderItem={renderItem}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
            />
          )}
        </View>
        {!isLoading && userDeleted && (
          <View className='items-center p-3 rounded mx-3 mt-1 bg-secondary-bg'>
            <TextPrimary className='text-sm'>
              You can't reply to this conversation anymore
            </TextPrimary>
          </View>
        )}
        {!isLoading && !userDeleted && (
          <ChatInput
            chatUser={currentChatUser}
            image={data?.profile_photo || ''}
            nickName={data?.nickname || ''}
            userId={userId}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default MessagesScreen;
