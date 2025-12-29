import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../api/modules/user';

interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  currentUser: null,
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      state.isAuthenticated = true;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    },
    deductMinutes: (state, action: PayloadAction<number>) => {
      if (state.currentUser) {
        const currentMinutes = state.currentUser.totalMinutes || 0;
        state.currentUser.totalMinutes = Math.max(0, currentMinutes - action.payload);
      }
    },
    clearUser: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setUser, updateUser, deductMinutes, clearUser } = userSlice.actions;
export default userSlice.reducer;