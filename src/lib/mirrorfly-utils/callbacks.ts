import store from 'store/redux/store';
import { MIX_BARE_JID } from 'lib/constants/chat';
import { addChatMessageItem, updateChatMessageSeenStatus, updateChatMessageStatus, updateMediaStatus } from 'store/redux/chatMessageDataSlice';
import { setXmppConnectionStatus } from 'store/redux/loggedInUserDataSlice';
import { addRecentChatItem, updateMsgByLastMsgId, updateRecentMessageStatus } from 'store/redux/recentChatDataSlice';
import { logoutClearVariables } from 'services/mirrorfly';
import { pushNotify } from './notify';
import { getNotifyMessage, getNotifyNickName, getUserIdFromJid } from 'lib/utils/chat';
import { resetTypingStatus, setTypingStatus } from 'store/redux/typingStatusDataSlice';
import { setPresenceData } from 'store/redux/presenceDataSlice';
import { setProgress } from 'store/redux/progressDataSlice';


export const callBacks = {
   connectionListener: (response: any) => {
      store.dispatch(setXmppConnectionStatus(response.status));
      if (response.status === 'LOGOUT') {
         logoutClearVariables();
      }
   },
   messageListener: async (res: any) => {
      switch (res.msgType) {
         case 'groupCreated':
         case 'receiveMessage':
         case 'groupProfileUpdated':
            store.dispatch(addRecentChatItem(res));
            store.dispatch(addChatMessageItem(res));
            if (
               !MIX_BARE_JID.test(res?.fromUserJid) &&
               !res.notification &&
               (res.msgType === 'receiveMessage' || res.msgType === 'carbonReceiveMessage')
            ) {
               pushNotify(res.msgId, getNotifyNickName(res), getNotifyMessage(res)!, res?.fromUserJid, false);
            }
            break;
         case 'delivered':
         case 'seen':
            store.dispatch(updateRecentMessageStatus(res));
            store.dispatch(updateChatMessageStatus(res));
            break;
         case 'acknowledge':
            if (res.type === 'seen') store.dispatch(updateChatMessageSeenStatus(res));
            if (res.type === 'acknowledge') {
               store.dispatch(updateRecentMessageStatus(res));
               store.dispatch(updateChatMessageStatus(res));
            }
            break;
         case 'composing':
         case 'carbonComposing':
            store.dispatch(setTypingStatus(res));
            break;
         case 'carbonGone':
         case 'gone':
            store.dispatch(resetTypingStatus(res));
            break;
      }
   },
   singleMessageDataListener:(res: any) => {
      store.dispatch(updateMsgByLastMsgId(res));
   },
   presenceListener:(res: any) => {
      store.dispatch(setPresenceData(res));
   },
   mediaDownloadListener: (res: any) => {
      store.dispatch(setProgress(res));
      if (res.progress === 100) {
         const mediaStatusObj = {
            msgId: res.msgId,
            is_downloaded: 2,
            local_path: res.local_path,
            userId: getUserIdFromJid(res.fromUserJid),
         };
         store.dispatch(updateMediaStatus(mediaStatusObj));
      }
   },
   mediaUploadListener: (res: any) => {
      store.dispatch(setProgress(res));
      if (res.progress === 100) {
         const mediaStatusObj = {
            msgId: res.msgId,
            is_uploading: 2,
            local_path: res.local_path,
            userId: getUserIdFromJid(res.fromUserJid),
         };
         store.dispatch(updateMediaStatus(mediaStatusObj));
      }
   },
};
