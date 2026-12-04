import {
  selectIngredientsError,
  selectIngredientsStatus,
} from '@selectors/ingredientsSelectors';
import { selectProfileOrders } from '@selectors/ordersSelectors';
import { fetchIngredients } from '@slices/ingredientsSlice';
import { fetchProfileOrders } from '@slices/profileOrdersSlice';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { ORDERS_REFRESH_INTERVAL_MS } from '@services/ordersConfig';
import { useDispatch, useSelector } from '@services/store';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, hasLoaded, error } = useSelector(selectProfileOrders);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  useEffect(() => {
    void dispatch(fetchProfileOrders());

    const intervalId = window.setInterval(() => {
      void dispatch(fetchProfileOrders());
    }, ORDERS_REFRESH_INTERVAL_MS);

    return (): void => {
      window.clearInterval(intervalId);
    };
  }, [dispatch]);

  const handleRetry = (): void => {
    if (ingredientsStatus === 'failed') {
      void dispatch(fetchIngredients());
    }
    void dispatch(fetchProfileOrders());
  };

  const ordersError = ingredientsStatus === 'failed' ? ingredientsError : error;
  const isInitialLoading =
    !ordersError &&
    (!hasLoaded || ingredientsStatus === 'idle' || ingredientsStatus === 'loading');

  return (
    <ProfileOrdersUI
      orders={orders}
      isLoading={isInitialLoading}
      error={ordersError}
      onRetry={handleRetry}
    />
  );
};
