import { resetPasswordApi } from '@api';
import { ResetPasswordUI } from '@ui-pages';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import type { SyntheticEvent } from 'react';

export const ResetPassword = (): React.JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState: unknown = location.state;

  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    void resetPasswordApi({ password, token })
      .then(() => {
        localStorage.removeItem('resetPassword');

        void navigate('/login', {
          replace: true,
          state: locationState,
        });
      })
      .catch((err: Error) => setError(err))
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
      errorText={error?.message}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
