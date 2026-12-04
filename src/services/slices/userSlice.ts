import {
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  updateUserApi,
} from '@api';
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';

import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TLoginData, TRegisterData } from '@api';
import type { TUser } from '@utils-types';

type UserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isAuthChecking: boolean;
  isUserRequestPending: boolean;
  loginError: string | null;
  registerError: string | null;
  updateUserError: string | null;
  logoutError: string | null;
};

const initialState: UserState = {
  user: null,
  isAuthChecked: false,
  isAuthChecking: false,
  isUserRequestPending: false,
  loginError: null,
  registerError: null,
  updateUserError: null,
  logoutError: null,
};

const saveTokens = (tokens: { accessToken: string; refreshToken: string }): void => {
  setCookie('accessToken', tokens.accessToken);
  localStorage.setItem('refreshToken', tokens.refreshToken);
};

const clearTokens = (): void => {
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
};

export const checkAuth = createAsyncThunk<
  TUser | null,
  void,
  { state: { user: UserState } }
>(
  'user/checkAuth',
  async () => {
    if (!getCookie('accessToken')) {
      if (!localStorage.getItem('refreshToken')) {
        return null;
      }

      await refreshToken();
    }

    const response = await getUserApi();

    if (!response.success) {
      throw new Error('Не удалось получить данные пользователя');
    }

    return response.user;
  },
  {
    condition: (_, { getState }) => {
      const { isAuthChecked, isAuthChecking } = getState().user;

      return !isAuthChecked && !isAuthChecking;
    },
  }
);

export const loginUser = createAsyncThunk<TUser, TLoginData>(
  'user/login',
  async (data) => {
    const response = await loginUserApi(data);

    saveTokens(response);

    return response.user;
  }
);

export const registerUser = createAsyncThunk<TUser, TRegisterData>(
  'user/register',
  async (data) => {
    const response = await registerUserApi(data);

    saveTokens(response);

    return response.user;
  }
);

export const updateUser = createAsyncThunk<TUser, Partial<TRegisterData>>(
  'user/update',
  async (data) => {
    const response = await updateUserApi(data);

    if (!response.success) {
      throw new Error('Не удалось обновить профиль');
    }

    return response.user;
  }
);

export const logoutUser = createAsyncThunk<void, void>('user/logout', async () => {
  const response = await logoutApi();

  if (!response.success) {
    throw new Error('Не удалось выйти из аккаунта');
  }

  clearTokens();
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.pending, (state) => {
        state.isAuthChecking = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
        state.isAuthChecking = false;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null;
        state.isAuthChecked = true;
        state.isAuthChecking = false;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginError = action.error.message ?? 'Не удалось войти';
      })

      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerError = action.error.message ?? 'Не удалось зарегистрироваться';
      })

      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.updateUserError = action.error.message ?? 'Не удалось сохранить профиль';
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthChecked = true;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.logoutError = action.error.message ?? 'Не удалось выйти';
      })

      .addMatcher(
        isAnyOf(
          loginUser.pending,
          registerUser.pending,
          updateUser.pending,
          logoutUser.pending
        ),
        (state) => {
          state.isUserRequestPending = true;
          state.loginError = null;
          state.registerError = null;
          state.updateUserError = null;
          state.logoutError = null;
        }
      )
      .addMatcher(
        isAnyOf(
          loginUser.fulfilled,
          loginUser.rejected,
          registerUser.fulfilled,
          registerUser.rejected,
          updateUser.fulfilled,
          updateUser.rejected,
          logoutUser.fulfilled,
          logoutUser.rejected
        ),
        (state) => {
          state.isUserRequestPending = false;
        }
      );
  },
});

export default userSlice.reducer;
