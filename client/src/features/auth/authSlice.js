import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, checked: false, serverOffset: 0 },
  reducers: {
    setSession(state, { payload }) {
      state.user = payload.user;
      state.checked = true;
      if (payload.serverNow) state.serverOffset = payload.serverNow - Date.now();
    },
    clearSession(state) {
      state.user = null;
      state.checked = true;
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
