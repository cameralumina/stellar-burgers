import { forgotPasswordApi } from '@api';
import { ForgotPasswordUI } from '@ui-pages';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import type { SyntheticEvent } from 'react';

export const ForgotPassword = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const locationState: unknown = location.state;

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    void forgotPasswordApi({ email })
      .then(() => {
        localStorage.setItem('resetPassword', 'true');

        void navigate('/reset-password', {
          replace: true,
          state: locationState,
        });
      })
      .catch((err: Error) => setError(err))
      .finally(() => setIsSubmitting(false));
  };

  return (
    <ForgotPasswordUI
      errorText={error?.message}
      email={email}
      setEmail={setEmail}
      handleSubmit={handleSubmit}
    />
  );
};
