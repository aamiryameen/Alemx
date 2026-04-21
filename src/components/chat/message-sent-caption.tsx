import React from 'react';
import { View, ViewProps } from 'react-native';

import Caption from 'components/typography/caption';
import { getConversationHistoryTime } from 'lib/utils/moment-utils';
import { getMessageStatusIcon } from 'lib/constants/chat/message-status';
import type { MFMessageStatus } from 'types/mf-sdk';


interface Props extends ViewProps {
  createdAt: string;
  msgStatus?: MFMessageStatus;
  isSender?: boolean;
}

function MessageSentCaption({
  msgStatus = 0,
  isSender = false,
  createdAt,
  className,
  ...rest
}: Props) {
  return (
    <View
      className={`flex-row items-center self-end ${className}`}
      {...rest}
    >
      <Caption className='text-[10px] font-int-light text-txt-dm-primary mr-0.5'>
        {getConversationHistoryTime(createdAt)}
      </Caption>
      {isSender && getMessageStatusIcon(msgStatus)}
    </View>
  );
}

export default MessageSentCaption;
