import { selectIsUserRequestPending, selectLoginError } from '@selectors/userSelectors';
import { loginUser } from '@slices/userSlice';
import { LoginUI } from '@ui-pages';
import { useState } from 'react';

import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

export const Login = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginError = useSelector(selectLoginError);
  const isUserRequestPending = useSelector(selectIsUserRequestPending);

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isUserRequestPending) {
      return;
    }

    void dispatch(loginUser({ email, password }));
  };

  return (
    <LoginUI
      errorText={loginError ?? undefined}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
