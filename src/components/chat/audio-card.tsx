import React from 'react';
import { View } from 'react-native';

import AudioPlayer from './audio-player';
import useMediaProgress from 'hooks/useMediaProgress';
import MessageSentCaption from './message-sent-caption';
import AttachmentProgressLoader from './attachment-progress-loader';
import type { MFChatMessage } from 'types/mf-sdk';


interface Props {
  item: MFChatMessage;
  isSender: boolean;
}

function AudioCard({ item, isSender }: Props) {
  const {
    createdAt,
    msgId,
    msgStatus,
    msgBody: {
      media,
      // @ts-ignore
      media: { file: { fileDetails = {} } = {}, is_uploading, is_downloaded, local_path = '', audioType = '' } = {},
    } = {},
  } = item;

  const uri = local_path || fileDetails?.uri;

  const { mediaStatus, downloadMedia, retryUploadMedia, cancelProgress } = useMediaProgress({
    mediaUrl: uri,
    uploadStatus: is_uploading || 0,
    downloadStatus: is_downloaded || 0,
    media: media,
    msgId: msgId,
  });

  return (
    <View
      className={`
        w-full px-2.5 py-1.5 rounded-b-xl
        ${isSender ? 'bg-[#333968] rounded-tr-sm rounded-tl-xl' : 'bg-secondary-bg rounded-tl-sm rounded-tr-xl'}
      `}
    >
      <View className='flex-row items-center w-full'>
        <AudioPlayer msgId={msgId} uri={uri} media={media} mediaStatus={mediaStatus} key={mediaStatus}>
          <AttachmentProgressLoader
            // @ts-ignore
            mediaStatus={mediaStatus}
            onDownload={downloadMedia}
            onUpload={retryUploadMedia}
            onCancel={cancelProgress}
            msgId={msgId}
          />
        </AudioPlayer>
      </View>
      <MessageSentCaption
        msgStatus={msgStatus}
        isSender={isSender}
        createdAt={createdAt}
      />
    </View>
  );
}

export default AudioCard;
