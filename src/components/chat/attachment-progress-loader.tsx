import React from 'react';
import { Pressable } from 'react-native';

import LoadingIndicator from 'components/loading-indicator';
import { MEDIA_STATUS_CONSTANTS } from 'lib/constants/chat';
import type { MediaDownloadStatus } from 'types/mf-sdk';
import DownloadIcon from 'assets/svgs/share.svg';


interface Props {
  mediaStatus: MediaDownloadStatus;
  msgId: string;
  onDownload: () => void;
  onCancel: () => void;
  onUpload: () => void;
}

const AttachmentProgressLoader = ({ mediaStatus, onDownload, onUpload, onCancel, msgId }: Props) => {
  switch (mediaStatus) {
    case MEDIA_STATUS_CONSTANTS.DOWNLOADING:
    case MEDIA_STATUS_CONSTANTS.UPLOADING:
      return (
        <Pressable onPress={onCancel} className='w-8 h-8 items-center justify-center'>
          <LoadingIndicator size={24} />
        </Pressable>
      );
    case MEDIA_STATUS_CONSTANTS.NOT_DOWNLOADED:
      return (
        <Pressable onPress={onDownload} className='w-8 h-8 items-center justify-center'>
          <DownloadIcon />
        </Pressable>
      );
    case MEDIA_STATUS_CONSTANTS.NOT_UPLOADED:
      return (
        <Pressable onPress={onUpload} className='w-8 h-8 items-center justify-center'>
          <DownloadIcon />
        </Pressable>
      );
    default:
      return null;
  }
};

export default React.memo(AttachmentProgressLoader);
