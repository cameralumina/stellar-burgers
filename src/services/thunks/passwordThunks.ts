import { forgotPasswordApi, resetPasswordApi } from '@api';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const requestPasswordReset = createAsyncThunk<void, { email: string }>(
  'password/requestReset',
  async (data) => {
    await forgotPasswordApi(data);
    localStorage.setItem('resetPassword', 'true');
  }
);

export const resetPassword = createAsyncThunk<void, { password: string; token: string }>(
  'password/reset',
  async (data) => {
    await resetPasswordApi(data);
    localStorage.removeItem('resetPassword');
  }
);
