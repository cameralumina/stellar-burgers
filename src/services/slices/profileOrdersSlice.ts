import { getOrdersApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type ProfileOrdersState = {
  orders: TOrder[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  requestId: string | null;
};

const initialState: ProfileOrdersState = {
  orders: [],
  isLoading: false,
  hasLoaded: false,
  error: null,
  requestId: null,
};

export const fetchProfileOrders = createAsyncThunk<
  TOrder[],
  void,
  { state: { profileOrders: ProfileOrdersState } }
>('profileOrders/fetchProfileOrders', getOrdersApi, {
  condition: (_, { getState }) => !getState().profileOrders.isLoading,
});

const profileOrdersSlice = createSlice({
  name: 'profileOrders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfileOrders.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchProfileOrders.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.hasLoaded = true;
        state.orders = action.payload;
        state.requestId = null;
      })
      .addCase(fetchProfileOrders.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить историю заказов';
        state.requestId = null;
      })
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export default profileOrdersSlice.reducer;
