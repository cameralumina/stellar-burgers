import { selectFeed } from '@selectors/ordersSelectors';
import { FeedInfoUI } from '@ui';

import { useSelector } from '@services/store';

import type { TOrder } from '@utils-types';

const MAX_DISPLAYED_ORDERS = 20;

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((order) => order.status === status)
    .map((order) => order.number)
    .slice(0, MAX_DISPLAYED_ORDERS);

export const FeedInfo = (): React.JSX.Element => {
  const feed = useSelector(selectFeed);
  const readyOrders = getOrders(feed.orders, 'done');
  const pendingOrders = getOrders(feed.orders, 'pending');

  return (
    <FeedInfoUI readyOrders={readyOrders} pendingOrders={pendingOrders} feed={feed} />
  );
};
