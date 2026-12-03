import {
  selectBurgerConstructor,
  selectConstructorPrice,
} from '@selectors/constructorSelectors';
import { BurgerConstructorUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import { useSelector } from '@services/store';

import type { TOrder } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element => {
  const constructorItems = useSelector(selectBurgerConstructor);
  const price = useSelector(selectConstructorPrice);

  const location = useLocation();
  const navigate = useNavigate();

  // TODO: Получить данные заказа из Redux.
  const orderRequest = false;
  const orderModalData: TOrder | null = null;

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest) {
      return;
    }

    // TODO: Проверять реальную авторизацию и оформлять заказ.
    void navigate('/login', {
      state: { from: location },
    });
  };

  const closeOrderModal = (): void => {
    // TODO: Сбросить данные оформленного заказа.
  };

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
