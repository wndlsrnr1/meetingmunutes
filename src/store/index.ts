import { configureStore } from '@reduxjs/toolkit';
import modal from './reducers/modal';
import spinner from './reducers/spinner';
import userReducer from './slices/userSlice';
import meetingReducer from './slices/meetingSlice';
import templateReducer from './slices/templateSlice';

export const store = configureStore({
  reducer: {
    modal,
    spinner,
    user: userReducer,
    meeting: meetingReducer,
    template: templateReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;