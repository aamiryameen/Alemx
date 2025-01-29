import {
  combineReducers,
  configureStore,
} from '@reduxjs/toolkit';

import draftReducer from './draftSlice';
import rosterDataReducer from './roasterDataSlice';
import presenceDataReducer from './presenceDataSlice';
import progressDataReducer from './progressDataSlice';
import recentChatDataReducer from './recentChatDataSlice';
import chatMessageDataReducer from './chatMessageDataSlice';
import loggedInUserDataReducer from './loggedInUserDataSlice';
import typingStatusDataReducer from './typingStatusDataSlice';


const appReducer = combineReducers({
  draftData: draftReducer,
  recentChatData: recentChatDataReducer,
  roasterData: rosterDataReducer,
  chatMessagesData: chatMessageDataReducer,
  loggedInUserData: loggedInUserDataReducer,
  presenceData: presenceDataReducer,
  typingData: typingStatusDataReducer,
  progressData: progressDataReducer,
});

const rootReducer = (state, action) => {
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
    serializableCheck: false,
  }),
});

export default store;
