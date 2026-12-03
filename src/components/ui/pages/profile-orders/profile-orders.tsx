import { ProfileMenu, OrdersList } from '@components';
import { Preloader } from '@ui';
import { clsx } from 'clsx';

import type { ProfileOrdersUIProps } from './type';

import styles from './profile-orders.module.css';

export const ProfileOrdersUI = ({
  orders,
  isLoading = false,
  error,
  onRetry,
}: ProfileOrdersUIProps): React.JSX.Element => (
  <main className={styles.main}>
    <div className={clsx('mt-30 mr-15', styles.menu)}>
      <ProfileMenu />
    </div>

    <div className={clsx('mt-10', styles.orders)}>
      {error && (
        <>
          <p role="alert" className="text text_type_main-default mb-4">
            {error}
          </p>
          <button type="button" onClick={onRetry}>
            Повторить запрос
          </button>
        </>
      )}

      {isLoading ? (
        <Preloader />
      ) : orders.length > 0 ? (
        <OrdersList orders={orders} />
      ) : !error ? (
        <p className="text text_type_main-medium">У вас пока нет заказов</p>
      ) : null}
    </div>
  </main>
);
