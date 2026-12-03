import { ResetPasswordUI } from '@ui-pages';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch } from '@services/store';
import { resetPassword } from '@services/thunks/passwordThunks';

import type { SyntheticEvent } from 'react';

export const ResetPassword = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState: unknown = location.state;

  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    void dispatch(resetPassword({ password, token }))
      .then((action) => {
        if (resetPassword.fulfilled.match(action)) {
          void navigate('/login', {
            replace: true,
            state: locationState,
          });
        } else {
          setError(action.error.message ?? 'Не удалось изменить пароль');
        }
      })
      .finally(() => setIsSubmitting(false));
  };

  useEffect(() => {
    if (!localStorage.getItem('resetPassword')) {
      void navigate('/forgot-password', {
        replace: true,
        state: locationState,
      });
    }
  }, [navigate, locationState]);

  return (
    <ResetPasswordUI
      errorText={error}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
