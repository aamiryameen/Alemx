import React from 'react';
import { View } from 'react-native';

import MessageSentCaption from './message-sent-caption';
import TextPrimary from 'components/typography/text-primary';
import type { MFChatMessage, MFMessageStatus } from 'types/mf-sdk';


interface Props {
  item: MFChatMessage;
  isSender: boolean;
  msgStatus: MFMessageStatus;
}

const TextCard = ({ item, isSender, msgStatus }: Props) => {
  const { createdAt = '', msgBody: { message = '', } = {} } = item;

  return (
    <View
      className={`px-2.5 py-1 rounded-b-xl
        ${isSender ? 'bg-[#333968] rounded-tr-sm rounded-tl-xl' : 'bg-secondary-bg rounded-tl-sm rounded-tr-xl'}
      `}
    >
      <TextPrimary className='text-sm'>
        {message}
      </TextPrimary>
      <MessageSentCaption
        msgStatus={msgStatus}
        isSender={isSender}
        createdAt={createdAt}
      />
    </View>
  );
};
export default TextCard;
