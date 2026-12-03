import { AppHeader, IngredientDetails, OrderInfo } from '@components';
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
import { Route, Routes } from 'react-router-dom';

import { ProtectedRoute } from '@components/protected-route';

import '../../index.css';

import styles from './app.module.css';

const App = (): React.JSX.Element => {
  // TODO: Получить состояние авторизации из Redux.
  const authStatus = {
    isAuthChecked: true,
    isAuthenticated: false,
  };

  return (
    <div className={styles.app}>
      <AppHeader />

      <Routes>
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
                <OrderInfo />
              </main>
            }
          />
        </Route>

        <Route
          path="/ingredients/:id"
          element={
            <main className={styles.detailPageWrap}>
              <IngredientDetails />
            </main>
          }
        />

        <Route
          path="/feed/:number"
          element={
            <main className={styles.detailPageWrap}>
              <OrderInfo />
            </main>
          }
        />

        <Route path="*" element={<NotFound404 />} />
      </Routes>
    </div>
  );
};

export default App;
