import { getOrderByNumberApi, orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type OrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  orderError: string | null;
  orderDetails: TOrder | null;
  requestedNumber: number | null;
  isDetailsLoading: boolean;
  detailsError: string | null;
  detailsRequestId: string | null;
};

const initialState: OrderState = {
  orderRequest: false,
  orderModalData: null,
  orderError: null,
  orderDetails: null,
  requestedNumber: null,
  isDetailsLoading: false,
  detailsError: null,
  detailsRequestId: null,
};

export const createOrder = createAsyncThunk<
  TOrder,
  string[],
  { state: { order: OrderState } }
>(
  'order/createOrder',
  async (ingredients) => {
    const response = await orderBurgerApi(ingredients);
    return response.order;
  },
  {
    condition: (_, { getState }) => !getState().order.orderRequest,
  }
);

export const fetchOrderDetails = createAsyncThunk<
  TOrder,
  number,
  { state: { order: OrderState } }
>(
  'order/fetchOrderDetails',
  async (number) => {
    const response = await getOrderByNumberApi(number);
    const order = response.orders?.find((item) => item.number === number);

    if (!response.success || !order) {
      throw new Error('Заказ не найден');
    }

    return order;
  },
  {
    condition: (number, { getState }) => {
      const { isDetailsLoading, requestedNumber } = getState().order;
      return !isDetailsLoading || requestedNumber !== number;
    },
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder: (state) => {
      state.orderModalData = null;
      state.orderError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.orderRequest = true;
        state.orderModalData = null;
        state.orderError = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orderRequest = false;
        state.orderModalData = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.orderRequest = false;
        state.orderError = action.error.message ?? 'Не удалось оформить заказ';
      })
      .addCase(fetchOrderDetails.pending, (state, action) => {
        state.isDetailsLoading = true;
        state.orderDetails = null;
        state.detailsError = null;
        state.requestedNumber = action.meta.arg;
        state.detailsRequestId = action.meta.requestId;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        if (state.detailsRequestId !== action.meta.requestId) {
          return;
        }
        state.isDetailsLoading = false;
        state.orderDetails = action.payload;
        state.detailsRequestId = null;
      })
      .addCase(fetchOrderDetails.rejected, (state, action) => {
        if (state.detailsRequestId !== action.meta.requestId) {
          return;
        }
        state.isDetailsLoading = false;
        state.detailsError = action.error.message ?? 'Не удалось загрузить заказ';
        state.detailsRequestId = null;
      })
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { clearOrder } = orderSlice.actions;

export default orderSlice.reducer;
