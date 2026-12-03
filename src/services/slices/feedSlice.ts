import { getFeedsApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { TOrdersData } from '@utils-types';

type FeedState = TOrdersData & {
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
};

const initialState: FeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  hasLoaded: false,
  error: null,
};

export const fetchFeed = createAsyncThunk<
  TOrdersData,
  void,
  { state: { feed: FeedState } }
>('feed/fetchFeed', getFeedsApi, {
  condition: (_, { getState }) => !getState().feed.isLoading,
});

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hasLoaded = true;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      });
  },
});

export default feedSlice.reducer;
