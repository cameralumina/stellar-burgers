import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsStatus,
} from '@selectors/ingredientsSelectors';
import { selectOrderState } from '@selectors/ordersSelectors';
import { fetchOrderDetails } from '@slices/orderSlice';
import { Preloader, OrderInfoUI } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { number } = useParams<{ number: string }>();
  const orderNumber = Number(number);
  const isValidNumber = Number.isInteger(orderNumber) && orderNumber > 0;

  const ingredients = useSelector(selectIngredients);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);
  const { orderDetails, requestedNumber, isDetailsLoading, detailsError } =
    useSelector(selectOrderState);

  useEffect(() => {
    if (isValidNumber) {
      void dispatch(fetchOrderDetails(orderNumber));
    }
  }, [dispatch, orderNumber, isValidNumber]);

  const orderInfo = useMemo(() => {
    if (!orderDetails || orderDetails.number !== orderNumber) {
      return null;
    }

    type IngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderDetails.ingredients.reduce(
      (acc: IngredientsWithCount, ingredientId) => {
        const ingredient = ingredients.find((item) => item._id === ingredientId);
        if (!ingredient) {
          return acc;
        }
        if (acc[ingredientId]) {
          acc[ingredientId].count += 1;
        } else {
          acc[ingredientId] = { ...ingredient, count: 1 };
        }
        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, ingredient) => acc + ingredient.price * ingredient.count,
      0
    );

    return {
      ...orderDetails,
      ingredientsInfo,
      date: new Date(orderDetails.createdAt),
      total,
    };
  }, [orderDetails, orderNumber, ingredients]);

  if (!isValidNumber) {
    return <p className="text text_type_main-medium">Некорректный номер заказа</p>;
  }

  if (ingredientsStatus === 'failed') {
    return (
      <p role="alert" className="text text_type_main-default">
        {ingredientsError}
      </p>
    );
  }

  if (
    ingredientsStatus === 'idle' ||
    ingredientsStatus === 'loading' ||
    isDetailsLoading ||
    requestedNumber !== orderNumber
  ) {
    return <Preloader />;
  }

  if (detailsError || !orderInfo) {
    return (
      <p role="alert" className="text text_type_main-default">
        {detailsError ?? 'Заказ не найден'}
      </p>
    );
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
