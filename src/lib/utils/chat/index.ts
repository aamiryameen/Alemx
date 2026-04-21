import RNFS from 'react-native-fs';
import { Image as ImageCompressor } from 'react-native-compressor';

import {
  MAX_HEIGHT_AND,
  MAX_HEIGHT_WEB,
  MAX_WIDTH_AND,
  MAX_WIDTH_WEB,
  MIN_HEIGHT_AND,
  MIN_HEIGHT_WEB,
  MIN_WIDTH_AND,
  MIN_WIDTH_WEB,
} from 'lib/constants/chat';
import SDK from 'lib/mirrorfly-sdk';
import { getCurrentUserJid } from 'services/mirrorfly';
import { MFMessageBody } from 'types/mf-sdk';
import { currentChatUser } from 'navigation/screens/messages';
import { getCurrentScreen } from '../navigation';


export function escapeRegExpReservedChars(str: string) {
  return String(str).replace(/[\\^$*+?.()|[\]{}]/g, '\\$&');
}

export function getUserIdFromJid(userJid: string) {
  return userJid && userJid.includes('@') ? userJid.split('@')[0] : userJid;
}

export const isLocalUser = (userId = '') => {
  if (!userId) {
    return false;
  }
  userId = getUserIdFromJid(userId)!;
  const currentUserJID = getCurrentUserJid();
  return userId === getUserIdFromJid(currentUserJID);
};

export const calculateWidthAndHeight = (width: number, height: number) => {
  let response = {};

  switch (true) {
     // Horizontal Video
     case width > height:
        let resultHeight = Math.round((height / width) * MAX_WIDTH_WEB);
        let resultHeightAnd = Math.round((height / width) * MAX_WIDTH_AND);

        response = {
           webWidth: MAX_WIDTH_WEB,
           webHeight: resultHeight > MIN_HEIGHT_WEB ? resultHeight : MIN_HEIGHT_WEB,
           androidWidth: MAX_WIDTH_AND,
           androidHeight: resultHeightAnd > MIN_HEIGHT_AND ? resultHeightAnd : MIN_HEIGHT_AND,
        };
        break;

     // Vertical Video
     case width < height:
        response = {
           webWidth: MIN_WIDTH_WEB,
           webHeight: MAX_HEIGHT_WEB,
           androidWidth: MIN_WIDTH_AND,
           androidHeight: MAX_HEIGHT_AND,
        };
        break;

     // Default/Square Video
     default:
        response = {
           webWidth: MAX_WIDTH_WEB,
           webHeight: MAX_WIDTH_WEB,
           androidWidth: MAX_WIDTH_AND,
           androidHeight: MAX_WIDTH_AND,
        };
        break;
  }
  return response;
};

export const getThumbImage = async (uri: string) => {
   const result = await ImageCompressor.compress(uri, {
      maxWidth: 200,
      maxHeight: 200,
      quality: 0.8,
   });
   const response = await RNFS.readFile(result, 'base64');
   return response;
};

export const getImageSource = (image: any) => {
   const isBase64 = typeof image === 'string' && image?.includes('data:image/');
   const uriBase = {
      uri: image,
   };
   return isBase64 ? uriBase : image;
};

export const getThumbBase64URL = (thumb: any) => `data:image/png;base64,${thumb}`;


export const convertBytesToKB = (bytes: number) => {
   if (bytes < 1024) {
      // If the size is less than 1KB, return bytes only
      return bytes + ' bytes';
   } else if (bytes < 1024 * 1024) {
      // If the size is less than 1MB, return in KB
      const KB = bytes / 1024;
      return KB.toFixed(2) + ' KB';
   } else {
      // If the size is 1MB or more, return in MB
      const MB = bytes / (1024 * 1024);
      return MB.toFixed(2) + ' MB';
   }
};

export const getNotifyMessage = (res: { msgBody: MFMessageBody}) => {
   switch (true) {
      case res.msgBody.message_type === 'text':
         return res?.msgBody?.message;
   }
};

export const getNotifyNickName = (res: any)=> {
   return (
      res?.msgBody?.nickName ||
      res?.profileDetails?.nickName ||
      res?.profileDetails?.userId ||
      getUserIdFromJid(res?.publisherJid)
   );
};

export const isActiveChat = (jid: string) => {
   return currentChatUser !== jid || getCurrentScreen() !== 'Messages';
};

export const sendSeenStatus = (publisherJid: string, msgId: string) => {
   SDK.sendSeenStatus(publisherJid, msgId);
};

export const sendTypingStatus = async (toJid: string) => {
   await SDK.sendTypingStatus(toJid);
};

export const sendTypingStatusGone = async (toJid: string) => {
   await SDK.sendTypingGoneStatus(toJid);
};

export const formatMillisecondsToTime = (milliseconds: number) => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
  const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds;

  return `${formattedMinutes}:${formattedSeconds}`;
};

// function formatMilliseconds(milliseconds: number) {
//    // Convert milliseconds to seconds
//    let totalSeconds = Math.floor(milliseconds / 1000);
   
//    // Calculate minutes and remaining seconds
//    let minutes = Math.floor(totalSeconds / 60);
//    let seconds = totalSeconds % 60;
   
//    // Format minutes and seconds to ensure two-digit format
//    let formattedMinutes = minutes.toString().padStart(2, '0');
//    let formattedSeconds = seconds.toString().padStart(2, '0');
   
//    // Return formatted time string
//    return `${formattedMinutes}:${formattedSeconds}`;
//  }
