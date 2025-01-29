import React, { memo, useCallback } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Message from './message-card';
import { CONNECTED } from 'lib/constants/chat';
import { sendSeenStatus } from 'lib/utils/chat';
import { currentChatUser } from 'navigation/screens/messages';
import { useXmppConnectionStatus } from 'store/redux/reduxHook';
import type { MFChatMessage } from 'types/mf-sdk';


interface Props {
  chatUser: string;
  item: MFChatMessage;
}

function ChatMessage({ chatUser, item }: Props) {
  const isSender = currentChatUser != item?.publisherJid;
  const useXmppStatus = useXmppConnectionStatus();

  useFocusEffect(
    useCallback(() => {
      // @ts-ignore
      if (useXmppStatus === CONNECTED && !isSender && item?.msgStatus !== 2) {
        sendSeenStatus(item.publisherJid, item.msgId);
      }
    }, [useXmppStatus, item?.msgId]),
  );

  return (
    <View className='mb-1.5'>
      <View className={`px-3 ${isSender ? 'self-end' : 'self-start'}`}>
         <View className={`min-w-[30%] max-w-[80%] ${item.msgBody.message_type === 'audio' && 'max-w-[90%] w-[90%]'}`}>
            <Message
              item={item}
              isSender={isSender}
              chatUser={chatUser}
            />
         </View>
      </View>
    </View>
  );
}

export default memo(ChatMessage);
