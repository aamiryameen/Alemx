import { createSlice } from '@reduxjs/toolkit';

import { isLocalUser } from 'lib/utils/chat';
import { clearState } from './clearSlice';
import { currentChatUser } from 'navigation/screens/messages';


const initialState = {
  recentChats: [],
  searchText: '',
};

const recentChatDataSlice = createSlice({
  name: 'recentChatData',
  initialState,
  reducers: {
    setRecentChats(state, action) {
      state.recentChats = [...state.recentChats, ...action.payload];
    },
    addRecentChatItem(state, action) {
      const { userJid, newIndex = 0, archiveSetting, publisherId, metadata } = action.payload;
      const index = state.recentChats.findIndex(item => item?.userJid === userJid);

      if (index !== -1) {
        const newData = [...state.recentChats];

        const updatedChat = {
          ...newData[index],
          ...action.payload,
          deleteStatus: 0,
          metadata,
        };

        if (userJid !== currentChatUser && !isLocalUser(publisherId)) {
          updatedChat.unreadCount += 1;
          updatedChat.isUnread = 1;
        }

        newData.splice(index, 1);
        newData.splice(newIndex, 0, updatedChat);

        state.recentChats = newData;
      } else if (action.payload) {
        const newChat = {
          ...action.payload,
          unreadCount: !isLocalUser(publisherId) ? 1 : 0,
          isUnread: !isLocalUser(publisherId) ? 1 : 0,
          userJid,
          metadata: metadata,
        };

        state.recentChats = [newChat, ...state.recentChats];
      }
    },
    updateRecentMessageStatus(state, action) {
      const { fromUserId: userId, msgStatus, msgId } = action.payload;
      const index = state.recentChats.findIndex(item => item.userId === userId && item.msgId === msgId);

      if (index !== -1) {
        state.recentChats[index].msgStatus = msgStatus;
      }
    },
    setSearchText(state, action) {
      state.searchText = action.payload;
    },
    clearRecentChatData(state, action) {
      const userJid = action.payload;
      const index = state.recentChats.findIndex(item => item.userJid === userJid);
      state.recentChats[index].msgBody = {};
    },
    updateMsgByLastMsgId(state, action) {
      const { userJid } = action.payload;
      const index = state.recentChats.findIndex(item => item.userJid === userJid);
      state.recentChats[index] = action.payload;
    },
    extraReducers: builder => {
      builder.addCase(clearState, () => initialState);
    },
   },
});

export const {
  setSearchText,
  setRecentChats,
  addRecentChatItem,
  clearRecentChatData,
  updateMsgByLastMsgId,
  updateRecentMessageStatus,
} = recentChatDataSlice.actions;

export default recentChatDataSlice.reducer;
