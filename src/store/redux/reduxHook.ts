import { useSelector } from 'react-redux';
import store from './store';
import { MFChatMessage, MFRecentChat } from 'types/mf-sdk'
import { getUserIdFromJid } from 'lib/utils/chat';
import { TypingUserData } from './typingStatusDataSlice';

export const useRecentChatData = (): MFRecentChat[] => useSelector(state => state.recentChatData.recentChats);
export const useUserType = (chatUser: string) =>
   useSelector(state => state.recentChatData.recentChats.find(item => item.userJid === chatUser)?.userType);
export const useRoasterData =(userId: string) => useSelector(state => state.rosterData.data[userId]);
export const useChatMessages = (userId: string | undefined): MFChatMessage[] => useSelector(state => state.chatMessagesData?.[userId]);
export const useChatMessage = (userId, msgId) => useSelector(state => state.chatMessagesData?.[userId]?.find(msg => msg.msgId === msgId));
export const useXmppConnectionStatus = () => useSelector(state => state.loggedInUserData.xmppStatus);
export const usePresenceData = (userId: string) => useSelector(state => state.presenceData[userId]);
export const useTypingData = (): TypingUserData[] => useSelector(state => state.typingData.users);

export const useReplyMessage =(userId: string) => useSelector(state => state.draftData.data[userId]?.replyMessage);
export const useTextMessage =(userId: string) => useSelector(state => state.draftData.data[userId]?.text);
export const useAudioRecording = userId => useSelector(state => state.draftData.data[userId]?.audioRecord);
export const useAudioRecordTime = userId => useSelector(state => state.draftData.data[userId]?.audioRecordTime);

export const getReplyMessage =(userId: string) => store.getState().draftData.data[userId]?.replyMessage || {};
export const getRecentChatData = () => store.getState().recentChatData.recentChats;
export const getSelectedChats = () => store.getState().recentChatData.recentChats.filter(item => item.isSelected === 1);
export const getChatMessages =(userId: string) => store.getState().chatMessagesData?.[userId];
export const getUserNameFromStore =(userId: string) => store.getState().rosterData.data?.[userId]?.nickName;
export const getSelectedChatMessages =(userId: string) =>
   store.getState().chatMessagesData?.[userId].filter(item => item.isSelected === 1);
export const getRoasterData =(userId: string) => store.getState().rosterData.data[getUserIdFromJid(userId)] || {};
export const getChatMessage = (userId, msgId) =>
   store.getState().chatMessagesData?.[userId]?.find(msg => msg.msgId === msgId);

export const getMediaProgress = msgId => store.getState().progressData[msgId];
export const useMediaProgress = msgId => useSelector(state => state.progressData[msgId]);
export const getAudioRecording = userId => store.getState().draftData.data[userId]?.audioRecord;
export const getAudioRecordTime = userId => store.getState().draftData.data[userId]?.audioRecordTime;