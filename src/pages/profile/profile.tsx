import {
  selectIsUserRequestPending,
  selectUpdateUserError,
  selectUser,
} from '@selectors/userSelectors';
import { updateUser } from '@slices/userSlice';
import { Preloader } from '@ui';
import { ProfileUI } from '@ui-pages';
import { useEffect, useState } from 'react';

import { useDispatch, useSelector } from '@services/store';

import type { TRegisterData } from '@api';
import type { ChangeEvent, SyntheticEvent } from 'react';

export const Profile = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const updateUserError = useSelector(selectUpdateUserError);
  const isUserRequestPending = useSelector(selectIsUserRequestPending);

  const name = user?.name ?? '';
  const email = user?.email ?? '';

  const [formValue, setFormValue] = useState({
    name,
    email,
    password: '',
  });

  useEffect(() => {
    setFormValue({
      name,
      email,
      password: '',
    });
  }, [name, email]);

  const isFormChanged =
    formValue.name !== name || formValue.email !== email || !!formValue.password;

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (!isFormChanged || isUserRequestPending) {
      return;
    }

    const changes: Partial<TRegisterData> = {};

    if (formValue.name !== name) {
      changes.name = formValue.name;
    }

    if (formValue.email !== email) {
      changes.email = formValue.email;
    }

    if (formValue.password) {
      changes.password = formValue.password;
    }

    void dispatch(updateUser(changes))
      .unwrap()
      .then((updatedUser) => {
        setFormValue({
          name: updatedUser.name,
          email: updatedUser.email,
          password: '',
        });
      })
      .catch(() => {
        // Ошибка уже сохранена в Redux.
      });
  };

  const handleCancel = (event: SyntheticEvent): void => {
    event.preventDefault();

    if (isUserRequestPending) {
      return;
    }

    setFormValue({
      name,
      email,
      password: '',
    });
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setFormValue((previousState) => ({
      ...previousState,
      [event.target.name]: event.target.value,
    }));
  };

  if (!user) {
    return <Preloader />;
  }

  return (
    <ProfileUI
      formValue={formValue}
      isFormChanged={isFormChanged}
      updateUserError={updateUserError ?? undefined}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
    />
  );
};
