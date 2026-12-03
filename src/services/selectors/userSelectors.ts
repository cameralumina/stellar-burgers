import type { RootState } from '@services/store';
import type { TUser } from '@utils-types';

export const selectUserState = (state: RootState): RootState['user'] => state.user;

export const selectUser = (state: RootState): TUser | null => state.user.user;

export const selectIsAuthChecked = (state: RootState): boolean =>
  state.user.isAuthChecked;

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.user.user !== null;

export const selectIsUserRequestPending = (state: RootState): boolean =>
  state.user.isUserRequestPending;

export const selectLoginError = (state: RootState): string | null =>
  state.user.loginError;

export const selectRegisterError = (state: RootState): string | null =>
  state.user.registerError;

export const selectUpdateUserError = (state: RootState): string | null =>
  state.user.updateUserError;

export const selectLogoutError = (state: RootState): string | null =>
  state.user.logoutError;
