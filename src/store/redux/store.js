import { combineReducers, configureStore } from '@reduxjs/toolkit';

import draftReducer from './draftSlice';
import rosterDataReducer from './roasterDataSlice';
import presenceDataReducer from './presenceDataSlice';
import progressDataReducer from './progressDataSlice';
import recentChatDataReducer from './recentChatDataSlice';
import chatMessageDataReducer from './chatMessageDataSlice';
import loggedInUserDataReducer from './loggedInUserDataSlice';
import typingStatusDataReducer from './typingStatusDataSlice';
import bookmarkReducer from './reelDataSlice';
// Wallet reducers
import { theme } from '@app/walletFeature/wallet/common/theme/redux';
import { wallets } from '@app/walletFeature/wallet/redux';

const appReducer = combineReducers({
  draftData: draftReducer,
  recentChatData: recentChatDataReducer,
  roasterData: rosterDataReducer,
  chatMessagesData: chatMessageDataReducer,
  loggedInUserData: loggedInUserDataReducer,
  presenceData: presenceDataReducer,
  typingData: typingStatusDataReducer,
  progressData: progressDataReducer,
  bookmarks: bookmarkReducer,
  theme,
  wallets
});

export const rootReducer = (state, action) => {
  if (action.type === 'clearState') {
    state = undefined;
  }

  return appReducer(state, action);
};

const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false
    })
});

export default store;
