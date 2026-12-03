import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { selectIsAuthChecked, selectIsAuthenticated } from '@selectors/userSelectors';
import { fetchIngredients } from '@slices/ingredientsSlice';
import { checkAuth } from '@slices/userSlice';
import { clsx } from 'clsx';
import { useEffect } from 'react';
import { matchPath, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import { ProtectedRoute } from '@components/protected-route';
import { useDispatch, useSelector } from '@services/store';

import type { Location } from 'react-router-dom';

import '../../index.css';

import styles from './app.module.css';

type ModalLocationState = {
  background?: Location;
};

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthChecked = useSelector(selectIsAuthChecked);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const authStatus = {
    isAuthChecked,
    isAuthenticated,
  };

  const locationState = location.state as ModalLocationState | null;

  const isPrivateOrderRoute =
    matchPath('/profile/orders/:number', location.pathname) !== null;

  const canOpenPrivateOrder = isAuthChecked && isAuthenticated;

  const backgroundLocation =
    isPrivateOrderRoute && !canOpenPrivateOrder ? undefined : locationState?.background;

  const orderRoute =
    matchPath('/feed/:number', location.pathname) ??
    matchPath('/profile/orders/:number', location.pathname);

  const orderNumber = orderRoute?.params.number;

  const orderTitle = orderNumber
    ? `#${orderNumber.padStart(6, '0')}`
    : 'Информация о заказе';

  const handleModalClose = (): void => {
    void navigate(-1);
  };

  useEffect(() => {
    void dispatch(fetchIngredients());
    void dispatch(checkAuth());
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <AppHeader />

      <Routes location={backgroundLocation ?? location}>
        <Route path="/" element={<ConstructorPage />} />
        <Route path="/feed" element={<Feed />} />

        <Route element={<ProtectedRoute {...authStatus} onlyGuest />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute {...authStatus} />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/orders" element={<ProfileOrders />} />

          <Route
            path="/profile/orders/:number"
            element={
              <main className={styles.detailPageWrap}>
                <h2
                  className={clsx(styles.detailHeader, 'text text_type_digits-default')}
                >
                  {orderTitle}
                </h2>
                <OrderInfo />
              </main>
            }
          />
        </Route>

        <Route
          path="/ingredients/:id"
          element={
            <main className={styles.detailPageWrap}>
              <h2 className={clsx(styles.detailHeader, 'text text_type_main-large')}>
                Детали ингредиента
              </h2>
              <IngredientDetails />
            </main>
          }
        />

        <Route
          path="/feed/:number"
          element={
            <main className={styles.detailPageWrap}>
              <h2 className={clsx(styles.detailHeader, 'text text_type_digits-default')}>
                {orderTitle}
              </h2>
              <OrderInfo />
            </main>
          }
        />

        <Route path="*" element={<NotFound404 />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route
            path="/ingredients/:id"
            element={
              <Modal title="Детали ингредиента" onClose={handleModalClose}>
                <IngredientDetails />
              </Modal>
            }
          />

          <Route
            path="/feed/:number"
            element={
              <Modal title={orderTitle} onClose={handleModalClose}>
                <OrderInfo />
              </Modal>
            }
          />

          <Route element={<ProtectedRoute {...authStatus} />}>
            <Route
              path="/profile/orders/:number"
              element={
                <Modal title={orderTitle} onClose={handleModalClose}>
                  <OrderInfo />
                </Modal>
              }
            />
          </Route>
        </Routes>
      )}
    </div>
  );
};

export default App;
