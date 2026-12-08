import { createSlice } from '@reduxjs/toolkit';

const slice = createSlice({
  name: 'notifications',
  initialState: { unread: 0, socket: 'connecting', feed: [], readyBanner: null, cashRequest: null, highlightPayment: null },
  reducers: {
    setUnread(state, { payload }) { state.unread = payload; },
    incUnread(state) { state.unread += 1; },
    setSocketStatus(state, { payload }) { state.socket = payload; },
    pushFeed(state, { payload }) { state.feed = [{ ...payload, id: `${Date.now()}-${Math.random()}` }, ...state.feed].slice(0, 20); },
    setReadyBanner(state, { payload }) { state.readyBanner = payload; },
    setCashRequest(state, { payload }) { state.cashRequest = payload; },
    setHighlightPayment(state, { payload }) { state.highlightPayment = payload; },
  },
});

export const { setUnread, incUnread, setSocketStatus, pushFeed, setReadyBanner, setCashRequest, setHighlightPayment } = slice.actions;
export default slice.reducer;
