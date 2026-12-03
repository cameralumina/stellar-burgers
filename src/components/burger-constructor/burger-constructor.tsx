import {
  selectBurgerConstructor,
  selectConstructorPrice,
} from '@selectors/constructorSelectors';
import { selectOrderState } from '@selectors/ordersSelectors';
import { selectIsAuthenticated, selectIsAuthChecked } from '@selectors/userSelectors';
import { clearOrder, createOrder } from '@slices/orderSlice';
import { BurgerConstructorUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const constructorItems = useSelector(selectBurgerConstructor);
  const price = useSelector(selectConstructorPrice);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const { orderRequest, orderModalData, orderError } = useSelector(selectOrderState);

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest || !isAuthChecked) {
      return;
    }

    if (!isAuthenticated) {
      void navigate('/login', { state: { from: location } });
      return;
    }

    const { bun, ingredients } = constructorItems;
    const ingredientIds = [
      bun._id,
      ...ingredients.map((ingredient) => ingredient._id),
      bun._id,
    ];

    void dispatch(createOrder(ingredientIds));
  };

  const closeOrderModal = (): void => {
    if (orderRequest) {
      return;
    }
    dispatch(clearOrder());
  };

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      orderError={orderError}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
