import { Preloader } from '@ui';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import type { Location } from 'react-router-dom';

type ProtectedRouteProps = {
  isAuthChecked: boolean;
  isAuthenticated: boolean;
  onlyGuest?: boolean;
};

type ProtectedRouteLocationState = {
  from?: Location;
};

export const ProtectedRoute = ({
  isAuthChecked,
  isAuthenticated,
  onlyGuest = false,
}: ProtectedRouteProps): React.JSX.Element => {
  const location = useLocation();

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyGuest && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onlyGuest && isAuthenticated) {
    const locationState = location.state as ProtectedRouteLocationState | null;

    return <Navigate to={locationState?.from ?? '/'} replace />;
  }

  return <Outlet />;
};
