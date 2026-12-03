import { ProfileUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';

export const Profile = (): React.JSX.Element => {
  /** TODO: Взять переменную из стора */
  const user = {
    name: '',
    email: '',
  };

  const { name, email } = user;

  const [formValue, setFormValue] = useState({
    name: user.name,
    email: user.email,
    password: '',
  });

  useEffect(() => {
    setFormValue((previousState) => ({
      ...previousState,
      name,
      email,
    }));
  }, [name, email]);

  const isFormChanged =
    formValue.name !== user.name ||
    formValue.email !== user.email ||
    !!formValue.password;

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
  };

  const handleCancel = (event: SyntheticEvent): void => {
    event.preventDefault();

    setFormValue({
      name: user.name,
      email: user.email,
      password: '',
    });
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setFormValue((previousState) => ({
      ...previousState,
      [event.target.name]: event.target.value,
    }));
  };

  return (
    <ProfileUI
      formValue={formValue}
      isFormChanged={isFormChanged}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
    />
  );
};
