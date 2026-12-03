import type { RootState } from '@services/store';

export const selectOrderState = (state: RootState): RootState['order'] => state.order;

export const selectFeed = (state: RootState): RootState['feed'] => state.feed;

export const selectProfileOrders = (state: RootState): RootState['profileOrders'] =>
  state.profileOrders;
