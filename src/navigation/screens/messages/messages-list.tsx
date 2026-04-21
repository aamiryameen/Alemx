import React, {
  useState,
  useCallback,
  createRef,
  useEffect,
} from 'react';
import { FlatList } from 'react-native';


import { getUserIdFromJid } from 'lib/utils/chat';
import ChatMessage from 'components/chat/chat-message';
import { fetchMessagesFromSDK } from 'lib/mirrorfly-utils';
import LoadingIndicator from 'components/loading-indicator';
import { useChatMessages } from 'store/redux/reduxHook';
import { MFChatMessage } from 'types/mf-sdk';


export const conversationFlatListRef = createRef<FlatList>();
conversationFlatListRef.current = {};

const ITEM_HEIGHT = 50;

interface Props {
  chatUser: string;
}

function MessagesList({ chatUser }: Props) {
  // const userId = getUserIdFromJid(chatUser);
  const [chatLoading, setChatLoading] = useState(false);
  const messages = useChatMessages(getUserIdFromJid(chatUser)) || [];

  const keyExtractor = useCallback((item: MFChatMessage) => item.msgId.toString(), []);
  const getItemLayout = useCallback((_: unknown, index: number) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }),[]);

  const chatMessageRender = useCallback(({ item }: { item: MFChatMessage }) => <ChatMessage chatUser={chatUser} item={item} />,
    [messages, chatUser],
  );

  async function initFunc() {
    try {
      await fetchMessagesFromSDK(chatUser);
    } catch (error) {
      console.log(error)
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    setChatLoading(true);
    initFunc();
  }, [chatUser]);

  return (
    <>
      {chatLoading && <LoadingIndicator />}
      {!chatLoading && messages && (
        <FlatList
          initialNumToRender={10}
          keyboardShouldPersistTaps={'always'}
          ref={conversationFlatListRef}
          data={messages}
          inverted={true}
          renderItem={chatMessageRender}
          keyExtractor={keyExtractor}
          maxToRenderPerBatch={20}
          scrollEventThrottle={16}
          windowSize={5}
          getItemLayout={getItemLayout}
        />
      )}
    </>
  );
}

export default MessagesList;
