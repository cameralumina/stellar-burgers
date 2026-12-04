import { selectIsUserRequestPending, selectLogoutError } from '@selectors/userSelectors';
import { logoutUser } from '@slices/userSlice';
import { ProfileMenuUI } from '@ui';
import { useLocation } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const ProfileMenu = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  const logoutError = useSelector(selectLogoutError);
  const isUserRequestPending = useSelector(selectIsUserRequestPending);

  const handleLogout = (): void => {
    if (isUserRequestPending) {
      return;
    }

    void dispatch(logoutUser());
  };

  return (
    <>
      <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />

      {logoutError && (
        <p role="alert" className="text text_type_main-default pt-4">
          {logoutError}
        </p>
      )}
    </>
  );
};
