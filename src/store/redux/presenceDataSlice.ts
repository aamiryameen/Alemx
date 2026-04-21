import { createSlice } from '@reduxjs/toolkit';
import { clearState } from './clearSlice';
import { getUserIdFromJid } from 'lib/utils/chat';

const initialState = {};

export type PresenceRes = {
   fromUserJid: string;
   status: 'online' | 'unavailable' | '';
};

const presenceDataSlice = createSlice({
   name: 'presenceData',
   initialState,
   reducers: {
      resetPresenceData() {
         return initialState;
      },
      setPresenceData(state, action) {
         const { fromUserJid } = action.payload as PresenceRes;
         const userId = getUserIdFromJid(fromUserJid);

         // @ts-ignore
         state[userId] = action.payload;
      },
      extraReducers: builder => {
         // @ts-ignore
         builder.addCase(clearState, () => initialState);
      },
   },
});

export const { resetPresenceData, setPresenceData } = presenceDataSlice.actions;

export default presenceDataSlice.reducer;
