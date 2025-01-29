import React from 'react';

import MessageSentCaption from './message-sent-caption';
import StyledFastImage from 'components/styled/fast-image';
import type { MFChatMessage, MFMessageStatus } from 'types/mf-sdk';


interface Props {
  item: MFChatMessage;
  isSender: boolean;
  msgStatus: MFMessageStatus;
}

function StickerMessageCard({ item, isSender, msgStatus }: Props) {
  const imageUrl = item?.msgBody?.message?.split('stck/');
  const stickerUrl = imageUrl?.[1];

  return (
    <>
      {!isSender && (
        <MessageSentCaption
          createdAt={item.createdAt}
          className='pl-2 mb-0.5'
        />
      )}
      <StyledFastImage
        className='w-36 h-36'
        source={{ uri: stickerUrl }}
      />
      {isSender && (
        <MessageSentCaption
          msgStatus={msgStatus}
          isSender={isSender}
          createdAt={item.createdAt}
          className='pr-2 self-end mt-0.5'
        />
      )}
    </>
  );
}

export default StickerMessageCard;
