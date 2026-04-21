import React, { memo } from 'react';

import TextCard from './text-card';
import AudioCard from './audio-card';
import StickerMessageCard from './sticker-card';
import type { MFChatMessage } from 'types/mf-sdk';
import LinkCard from './link-card';
import LinkReelCard from './link-reel-card';

interface Props {
  chatUser: string;
  item: MFChatMessage;
  isSender: boolean;
}

function Message({ chatUser, item, isSender }: Props) {
  const message_type = item?.msgBody?.message_type;
  const isSticker = item?.msgBody?.message?.includes('stck/');
  const isPostLink = item?.msgBody?.message?.startsWith('post-share-link');
  const isReelLink = item?.msgBody?.message?.startsWith('reel-share-link');

  if (message_type === 'text' && isPostLink) {
    return (
      <LinkCard item={item} isSender={isSender} msgStatus={item.msgStatus} />
    );
  }

  if (message_type === 'text' && isReelLink) {
    return (
      <LinkReelCard
        item={item}
        isSender={isSender}
        msgStatus={item.msgStatus}
      />
    );
  }

  if (message_type === 'text' && !isSticker) {
    return (
      <TextCard item={item} isSender={isSender} msgStatus={item.msgStatus} />
    );
  }

  if (message_type === 'text' && isSticker) {
    return (
      <StickerMessageCard
        item={item}
        isSender={isSender}
        msgStatus={item.msgStatus}
      />
    );
  }

  if (message_type === 'audio') {
    return <AudioCard item={item} isSender={isSender} />;
  }
}

export default memo(Message);
