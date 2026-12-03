import {
  selectIsUserRequestPending,
  selectRegisterError,
} from '@selectors/userSelectors';
import { registerUser } from '@slices/userSlice';
import { RegisterUI } from '@ui-pages';
import { useState } from 'react';

import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

export const Register = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const registerError = useSelector(selectRegisterError);
  const isUserRequestPending = useSelector(selectIsUserRequestPending);

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isUserRequestPending) {
      return;
    }

    void dispatch(
      registerUser({
        name: userName,
        email,
        password,
      })
    );
  };

  return (
    <RegisterUI
      errorText={registerError ?? undefined}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={handleSubmit}
    />
  );
};
