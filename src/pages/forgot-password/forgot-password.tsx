import { ForgotPasswordUI } from '@ui-pages';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch } from '@services/store';
import { requestPasswordReset } from '@services/thunks/passwordThunks';

import type { SyntheticEvent } from 'react';

export const ForgotPassword = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const locationState: unknown = location.state;

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    void dispatch(requestPasswordReset({ email }))
      .then((action) => {
        if (requestPasswordReset.fulfilled.match(action)) {
          void navigate('/reset-password', {
            replace: true,
            state: locationState,
          });
        } else {
          setError(action.error.message ?? 'Не удалось восстановить пароль');
        }
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <ForgotPasswordUI
      errorText={error}
      email={email}
      setEmail={setEmail}
      handleSubmit={handleSubmit}
    />
  );
};
