import RNFS from 'react-native-fs';

import SDK from 'lib/mirrorfly-sdk';
import store from 'store/redux/store';
import CHAT_CONFIG from 'lib/chat/config';
import { DOCUMENT_FORMATS } from 'lib/constants/chat';
import { getCurrentUserJid } from 'services/mirrorfly';
import { changeTimeFormat } from 'lib/utils/moment-utils';
import { currentChatUser } from 'navigation/screens/messages';
import { calculateWidthAndHeight, getUserIdFromJid } from 'lib/utils/chat';
import {
  addRecentChatItem,
  setRecentChats
} from 'store/redux/recentChatDataSlice';
import {
  addChatMessageItem,
  setChatMessages,
  updateMediaStatus
} from 'store/redux/chatMessageDataSlice';
import type { ChatType, MessageMetaData, MessageType } from 'types/mf-sdk';

let chatPage = {};
let hasNextChatPage = {};
let hasNextRecentChatPage = true;
let recentChatPage = 1;
let mediaUploadQueue = {};
let typingStatusSent = false;

export const resetVariable = () => {
  chatPage = {};
  hasNextChatPage = {};
  hasNextRecentChatPage = true;
  recentChatPage = 1;
};

export const getRecentChatPage = () => recentChatPage;

export const setRecentChatPage = (val: number) => {
  recentChatPage = val;
};

export const getHasNextRecentChatPage = () => hasNextRecentChatPage;

// export const updateRosterDataForRecentChats = (singleRecentChatList: MFRecentChat[]) => {
//   const userProfileDetails = singleRecentChatList.map(chat => chat.profileDetails);
//   store.dispatch(setRoasterData(userProfileDetails));
// };

export const fetchRecentChats = async () => {
  const page = getRecentChatPage();
  const { statusCode, data = [] } = await SDK.getRecentChats(
    page,
    CHAT_CONFIG.recentChatsPerPage
  );

  if (statusCode === 200) {
    if (data.length) {
      setRecentChatPage(page + 1);
    }
    store.dispatch(setRecentChats(data));
    hasNextRecentChatPage = data.length !== 0;
    //   updateRosterDataForRecentChats(data);
  }

  return data;
};

export const getSenderMessageObj = (dataObj: any, idx?: number) => {
  const {
    msgType,
    msgId,
    chatType,
    message = '',
    file,
    fileOptions = {},
    fileDetails,
    replyTo,
    fromUserJid,
    // location = {},
    // contact = {},
    isMuted = 0,
    metadata
  } = dataObj;

  const publisherJid = getCurrentUserJid();
  const timestamp = Date.now();
  const msgBody = {
    message_type: msgType,
    ...(replyTo && { replyTo })
  };

  switch (msgType) {
    case 'text':
      msgBody.message = message;
      break;
    default:
      let webWidth = 0,
        webHeight = 0,
        androidWidth = 0,
        androidHeight = 0,
        originalWidth = 0,
        originalHeight = 0;
      if (msgType === 'image') {
        const mediaDimension = calculateWidthAndHeight(
          fileDetails?.width,
          fileDetails?.height
        );
        // @ts-ignore
        ({ webWidth, webHeight, androidWidth, androidHeight } = mediaDimension);
      } else if (msgType === 'video') {
        ({ originalWidth, originalHeight } = fileDetails);
        const mediaDimension = calculateWidthAndHeight(
          fileDetails?.width,
          fileDetails?.height
        );
        // @ts-ignore
        ({ webWidth, webHeight, androidWidth, androidHeight } = mediaDimension);
      }
      msgBody.message = '';
      msgBody.media = {
        file,
        caption: fileOptions.caption || '',
        fileName: fileOptions.fileName,
        file_size: fileOptions.fileSize,
        is_downloaded: 2,
        is_uploading: idx === 0 ? 1 : 0,
        file_url: '',
        duration: fileOptions.duration || 0,
        local_path: '',
        thumb_image: fileOptions.thumbImage,
        webWidth: webWidth,
        webHeight: webHeight,
        androidWidth: androidWidth,
        androidHeight: androidHeight,
        originalWidth,
        originalHeight
      };
      break;
  }

  const retunVal = {
    chatType: chatType,
    createdAt: changeTimeFormat(timestamp),
    deleteStatus: 0,
    recallStatus: 0,
    favouriteStatus: 0,
    fromUserId: getUserIdFromJid(fromUserJid),
    fromUserJid,
    msgBody: msgBody,
    msgId: msgId,
    msgStatus: 3,
    muteStatus: isMuted,
    timestamp: timestamp,
    publisherId: getUserIdFromJid(publisherJid),
    publisherJid,
    userJid: fromUserJid,
    userId: getUserIdFromJid(fromUserJid),
    metadata
  };

  return retunVal;
};

export async function handleSendTextMessage({
  message,
  metadata
}: {
  message: string;
  metadata: MessageMetaData;
}) {
  const chatUser = currentChatUser;
  // const userId = getUserIdFromJid(chatUser);

  const replyTo = '';
  const msgId = SDK.randomString(8, 'BA');
  // store.dispatch(setReplyMessage({ userId, message: {} }));

  const dataObj = {
    jid: chatUser,
    msgType: 'text',
    message: message,
    chatType: 'chat',
    msgId,
    fromUserJid: chatUser,
    replyTo,
    isMuted: 0,
    metadata
  };

  const senderObj = getSenderMessageObj(dataObj);
  store.dispatch(addChatMessageItem(senderObj));
  store.dispatch(addRecentChatItem(senderObj));

  await SDK.sendTextMessage(chatUser, message, msgId, replyTo, metadata);
}

export async function handleSendSharePost({
  message,
  metadata,
  chatUser
}: {
  message: string;
  metadata: MessageMetaData;
  chatUser: string;
}) {
  // const userId = getUserIdFromJid(chatUser);

  const replyTo = '';
  const msgId = SDK.randomString(8, 'BA');
  // store.dispatch(setReplyMessage({ userId, message: {} }));

  const dataObj = {
    jid: chatUser,
    msgType: 'text',
    message: message,
    chatType: 'chat',
    msgId,
    fromUserJid: chatUser,
    replyTo,
    isMuted: 0,
    metadata
  };

  const senderObj = getSenderMessageObj(dataObj);
  store.dispatch(addChatMessageItem(senderObj));
  store.dispatch(addRecentChatItem(senderObj));

  await SDK.sendTextMessage(chatUser, message, msgId, replyTo, metadata);
}

export const sendMediaMessage = async (
  messageType: MessageType,
  files: any,
  chatType: ChatType,
  fromUserJid: string,
  toUserJid: string,
  metadata: MessageMetaData
) => {
  if (messageType === 'media') {
    const isMuted = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i],
        msgId = SDK.randomString(8, 'BA');
      const {
        caption = '',
        fileDetails = {},
        fileDetails: {
          fileSize,
          filename,
          duration,
          uri,
          type,
          replyTo = '',
          thumbImage: fileDetailsThumbImage
        } = {}
      } = file;
      const isDocument = DOCUMENT_FORMATS.includes(type);
      const msgType = isDocument ? 'file' : type.split('/')[0];
      let _uri = uri;
      console.log('_uri ==>', _uri);
      file.fileDetails = { ...file.fileDetails, uri: _uri };
      let thumbImage = '';
      // thumbImage = msgType === 'video' ? fileDetailsThumbImage || (await getVideoThumbImage(_uri)) : thumbImage;
      let fileOptions = {
        fileName: filename,
        fileSize: fileSize,
        caption: caption,
        uri: _uri,
        duration: duration,
        msgId: msgId,
        thumbImage: thumbImage
      };

      const dataObj = {
        jid: toUserJid,
        msgType,
        chatType: chatType,
        msgId,
        file,
        fileOptions,
        fileDetails: fileDetails,
        fromUserJid: toUserJid,
        replyTo,
        isMuted,
        metadata
      };
      const conversationChatObj = getSenderMessageObj(dataObj, i);
      // conversationChatObj.archiveSetting = getArchive();
      const userId = getUserIdFromJid(toUserJid);
      store.dispatch(addChatMessageItem(conversationChatObj));
      store.dispatch(addRecentChatItem(conversationChatObj));
      if (!mediaUploadQueue[userId]) {
        mediaUploadQueue[userId] = []; // Initialize the array if it doesn't exist
      }

      mediaUploadQueue[userId].push(conversationChatObj);
      if (i === 0) {
        const {
          msgId,
          userJid,
          msgBody: { media = {}, media: { file = {} } = {} } = {}
        } = conversationChatObj;
        uploadFileToSDK(file, userJid, msgId, media, metadata);
      }
    }
  }
};

const parseAndSendMessage = async (
  message: any,
  chatType: ChatType,
  messageType: MessageType,
  fromUserJid: string,
  toUserJid: string,
  replyTo = '',
  metadata: MessageMetaData
) => {
  const { content } = message;
  content[0].fileDetails.replyTo = replyTo;
  sendMediaMessage(
    messageType,
    content,
    chatType,
    fromUserJid,
    toUserJid,
    metadata
  );
};

export const handleSendMediaMessage = async (obj = {}) => {
  const { messageType, metadata } = obj;

  const chatUser = currentChatUser;
  const replyTo = '';

  // store.dispatch(setReplyMessage({ userId, message: {} }));

  // handleConversationScollToBottom();
  await parseAndSendMessage(
    obj,
    'chat',
    messageType,
    getCurrentUserJid(),
    chatUser,
    replyTo,
    metadata
  );
};

export async function handleSendAudioMessage({
  audioUri,
  duration,
  metadata,
  fileName
}: {
  audioUri: string;
  duration: number;
  fileName: string;
  metadata: MessageMetaData;
}) {
  try {
    const replyTo = '';
    const chatUser = currentChatUser;
    const msgId = SDK.randomString(8, 'BA');
    const normalizedPath = audioUri.replace('file:////', 'file:///');

    const fileExists = await RNFS.exists(audioUri);

    if (!fileExists) {
      console.error('File does not exist:', audioUri);
      return;
    }

    const fileStats = await RNFS.stat(normalizedPath);

    const date = new Date(fileStats.mtime);

    const audioFile = {
      duration: duration,
      extension: 'mp3',
      fileSize: fileStats.size,
      filename: fileName,
      modificationTimestamp: date.getTime(),
      type: 'audio/mp3',
      uri: normalizedPath,
      width: 0,
      height: 0
    };

    const fileOptions = {
      androidHeight: 0,
      androidWidth: 0,
      audioType: 'audio/mp3',
      caption: '',
      duration,
      msgId,
      originalHeight: 0,
      originalWidth: 0,
      webHeight: 0,
      webWidth: 0
    };

    //   const dataObj = {
    //     // jid: toUserJid,
    //     // msgType,
    //     // chatType: chatType,
    //     // msgId,
    //     // file,
    //     // fileOptions,
    //     fileDetails: fileDetails,
    //     fromUserJid: toUserJid,
    //     replyTo,
    //     isMuted,
    //  };

    const dataObj = {
      jid: chatUser,
      msgType: 'media',
      chatType: 'chat',
      msgId,
      file: audioFile,
      fileDetails: fileOptions,
      fileOptions,
      fromUserJid: chatUser,
      replyTo,
      isMuted: 0,
      metadata
    };

    const senderObj = getSenderMessageObj(dataObj);
    store.dispatch(addChatMessageItem(senderObj));
    store.dispatch(addRecentChatItem(senderObj));
    await SDK.sendAudioMessage(
      chatUser,
      audioFile,
      fileOptions,
      replyTo,
      metadata
    );
  } catch (error) {
    console.log(error);
  }
}

export const fetchMessagesFromSDK = async (
  fromUserJId: string,
  forceGetFromSDK = false,
  pageReset = false
) => {
  const userId = getUserIdFromJid(fromUserJId);
  // const messsageList = getChatMessages(userId) || [];
  // if (messsageList.length && !forceGetFromSDK) {
  //    return;
  // }
  if (pageReset) {
    // @ts-ignore
    delete chatPage[userId];
  }

  // @ts-ignore
  const page = chatPage[userId] || 1;

  const {
    statusCode,
    userJid,
    data = []
  } = await SDK.getChatMessages(
    fromUserJId,
    page,
    CHAT_CONFIG.chatMessagesSizePerPage
  );

  if (statusCode === 200) {
    let hasEqualDataFetched = data.length !== 0;
    if (data.length && hasEqualDataFetched) {
      // @ts-ignore
      chatPage[userId] = page + 1;
    }

    // @ts-ignore
    hasNextChatPage[userId] = hasEqualDataFetched;
    store.dispatch(setChatMessages({ userJid, data }));
  }

  return data;
};

export function getExtension(name = '', isDotrequired = true) {
  if (!name) {
    return '';
  }
  const lastDot = name.substring(name.lastIndexOf('.') + 1, name.length);
  return isDotrequired ? '.' + lastDot : lastDot;
}

export const getExtention = (filename: string) => {
  // To get the file extension
  const dotIndex = filename.lastIndexOf('.');
  return dotIndex !== -1 ? filename.substring(dotIndex + 1) : undefined;
};

export const mediaObjContructor = (_package, file) => {
  let mediaObj = {
    extension: '',
    type: '',
    modificationTimestamp: Date.now(),
    uri: '',
    fileSize: 0,
    width: 0,
    height: 0,
    filename: '',
    duration: 0
  };

  switch (_package) {
    case 'CAMERA_ROLL':
      const { image, type } = file;

      // @ts-ignore
      mediaObj.extension = getExtention(image.filename);
      mediaObj.uri = image.uri;
      mediaObj.fileSize = image.fileSize;
      mediaObj.type = type;
      mediaObj.width = image.width;
      mediaObj.height = image.height;
      mediaObj.duration = image.playableDuration * 1000;
      mediaObj.filename = image.filename;
      // @ts-ignore
      mediaObj.thumbImage = image.thumbImage || '';
      return mediaObj;
    case 'DOCUMENT_PICKER':
      // @ts-ignore
      mediaObj.extension = getExtention(file.name);
      mediaObj.uri = `${file.fileCopyUri}`;
      mediaObj.fileSize = file.size;
      mediaObj.type = file.type;
      mediaObj.filename = file.name;
      mediaObj.duration = file.duration * 1000 || 0;
      return mediaObj;
    case 'IMAGE_PICKER':
      // @ts-ignore
      mediaObj.extension = getExtention(file.path);
      mediaObj.uri = file.path;
      mediaObj.type = file.mime;
      mediaObj.fileSize = file.size;
      mediaObj.filename = file.path.split('/').pop();
      mediaObj.width = file.width;
      mediaObj.height = file.height;
      mediaObj.modificationTimestamp = file.modificationDate;
      return mediaObj;
    case 'RN_CAMERA':
      // @ts-ignore
      mediaObj.extension = getExtention(file.uri);
      mediaObj.uri = file.uri;
      mediaObj.fileSize = file.size;
      mediaObj.width = file.width;
      mediaObj.height = file.height;
      mediaObj.filename = file.uri.split('/').pop();
      mediaObj.duration = file.duration * 1000 || 0;
      mediaObj.type = file.type + '/' + mediaObj.extension;
      return mediaObj;
    case 'AUDIO_RECORD':
      mediaObj.extension = getExtension(file.fileCopyUri, false);
      mediaObj.uri = `${file.fileCopyUri}`;
      mediaObj.fileSize = file.size;
      mediaObj.type = file.type;
      mediaObj.filename = file.name;
      mediaObj.duration = file.duration || 0;
      return mediaObj;
    case 'REDUX':
      mediaObj.extension = getExtension(file.local_path, false);
      mediaObj.uri = file.local_path;
      mediaObj.fileSize = file.file_size;
      mediaObj.duration = file.duration;
      mediaObj.filename = file.fileName;
      mediaObj.type = file.fileType;
      return mediaObj;
    default:
      break;
  }
};

// @ts-ignore
export const uploadFileToSDK = async (
  file,
  jid: string,
  msgId: string,
  media,
  metadata
) => {
  try {
    const {
      caption = '',
      fileDetails: {
        replyTo = '',
        duration = 0,
        audioType = '',
        type = ''
      } = {}
    } = file;
    const isDocument = DOCUMENT_FORMATS.includes(type);
    const msgType = isDocument
      ? 'file'
      : type?.split('/')[0] || media.fileType.split('/')[0];

    let fileOptions = {
      msgId: msgId,
      caption: caption,
      duration: duration,
      webWidth: media.webWidth || 0,
      webHeight: media.webHeight || 0,
      androidWidth: media.androidWidth || 0,
      androidHeight: media.androidHeight || 0,
      originalWidth: media.originalWidth || 0,
      originalHeight: media.originalHeight || 0,
      ...((msgType === 'video' || msgType === 'image') && {
        thumbImage: media?.thumb_image
      }),
      ...(msgType === 'audio' && { audioType })
    };

    // let response = {};
    // response = await SDK.sendMediaMessage(jid, msgId, msgType, file.fileDetails, fileOptions, replyTo, {
    //    broadCastIdMedia: SDK.randomString(8, 'BA'),
    // });

    let response = {};
    response = await SDK.sendMediaMessage(
      jid,
      msgId,
      msgType,
      file.fileDetails,
      fileOptions,
      replyTo,
      metadata
    );

    console.log('response ==>', JSON.stringify(response, null, 2));

    let updateObj = {
      msgId,
      // @ts-ignore
      statusCode: response?.statusCode,
      userId: getUserIdFromJid(jid)
    };

    // @ts-ignore
    if (response?.statusCode !== 200) {
      // @ts-ignore
      updateObj.is_uploading = 3;
      store.dispatch(updateMediaStatus(updateObj));

      // @ts-ignore
      console.log(response?.message);
    }
  } catch (error) {
    console.log('uploadFileToSDK -->', error);
  }
};

// export const uploadFileToSDK = async (file, jid, msgId, media) => {
//   try {
//      const { caption = '', fileDetails: { replyTo = '', duration = 0, audioType = '', type = '' } = {} } = file;
//      const isDocument = DOCUMENT_FORMATS.includes(type);
//      const msgType = isDocument ? 'file' : type?.split('/')[0] || media.fileType.split('/')[0];
//      let fileOptions = {
//         msgId: msgId,
//         caption: caption,
//         duration: duration,
//         webWidth: media.webWidth || 0,
//         webHeight: media.webHeight || 0,
//         androidWidth: media.androidWidth || 0,
//         androidHeight: media.androidHeight || 0,
//         originalWidth: media.originalWidth || 0,
//         originalHeight: media.originalHeight || 0,
//         ...((msgType === 'video' || msgType === 'image') && {
//            thumbImage: media?.thumb_image,
//         }),
//         ...(msgType === 'audio' && { audioType }),
//      };

//      let response = {};
//      response = await SDK.sendMediaMessage(jid, msgId, msgType, file.fileDetails, fileOptions, replyTo, {
//         broadCastIdMedia: SDK.randomString(8, 'BA'),
//      });
//      console.log('response ==>', JSON.stringify(response, null, 2));
//      let updateObj = {
//         msgId,
//         statusCode: response.statusCode,
//         userId: getUserIdFromJid(jid),
//      };
//      if (response?.statusCode !== 200) {
//         updateObj.is_uploading = 3;
//         store.dispatch(updateMediaStatus(updateObj));
//         showToast(response.message);
//      }
//   } catch (error) {
//      console.log('uploadFileToSDK -->', error);
//   }
// };

export function updateTypingStatus(jid: string) {
  if (!typingStatusSent) {
    SDK.sendTypingStatus(jid);
    typingStatusSent = true;
  }
}

export function updateTypingGoneStatus(jid: string) {
  if (typingStatusSent) {
    SDK.sendTypingGoneStatus(jid);
    typingStatusSent = false;
  }
}
