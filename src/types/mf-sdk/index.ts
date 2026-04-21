import { MEDIA_STATUS_CONSTANTS } from 'lib/constants/chat';


export type ChatType = 'chat';
export type MessageType = 'text' | 'media' | 'sticker' | 'audio';

export type MessageMetaData = {
  images: string;
  nickNames: string;
  userIds: string; 
};

export type MFMessageProfileDetails = {
  colorCode: string;
  email: string;
  image: string;
  isAdminBlocked: number;
  mobileNumber: string;
  nickName: string;
  status: string;
  userId: string;
  userJid: string;
};

export type MFMessageBody = {
  mentionedUsersIds: string;
  message: string;
  message_type: MessageType;
  mid: string;
  nickName: string;
  replyTo: string;
};

export type MFMessageStatus = 0 | 1 | 2;

export type MFRecentChat = {
  archiveStatus: number;
  chatType: ChatType;
  createdAt: string;
  deleteStatus: number; 
  fromUserId: string;
  fromUserJid: string;
  isUnread: number; 
  metadata: MessageMetaData;
  msgBody: MFMessageBody;
  msgId: string;
  msgStatus: MFMessageStatus;
  msgType: MessageType;
  muteStatus: number;
  profileDetails: MFMessageProfileDetails;
  publisherId: string;
  publisherJid: string;
  recallStatus: number;
  timestamp: number;
  toUserJid: string;
  unreadCount: number;
  userId: string;
  userJid: string;
};

export type MFChatMessage = {
  chatType: ChatType;
  createdAt: string;
  deleteStatus: number;
  fromUserId: string;
  fromUserJid: string;
  isDeleted: number;
  isRecall: number;
  metadata: {};
  msgBody: MFMessageBody;
  msgId: string;
  msgStatus: 1;
  publisherId: string;
  publisherJid: string;
  recallStatus: 0;
  timestamp: number;
  toUserJid: string;
};


export type MediaDownloadStatus = keyof typeof MEDIA_STATUS_CONSTANTS;
