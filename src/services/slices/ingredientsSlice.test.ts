import { describe, expect, it } from '@jest/globals';

import ingredientsReducer, { fetchIngredients } from './ingredientsSlice';

import type { TIngredient } from '@utils-types';

const initialState: ReturnType<typeof ingredientsReducer> = {
  ingredients: [],
  status: 'idle',
  error: null,
};

const ingredient: TIngredient = {
  _id: 'bun-1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 165,
  price: 100,
  image: '/bun.png',
  image_large: '/bun.png',
  image_mobile: '/bun.png',
};

const requestId = 'ingredients-request';

describe('ingredientsSlice', (): void => {
  it('возвращает начальное состояние при неизвестном экшене', (): void => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual(initialState);
  });

  it('устанавливает состояние загрузки и сбрасывает предыдущую ошибку', (): void => {
    const previousState: ReturnType<typeof ingredientsReducer> = {
      ...initialState,
      status: 'failed',
      error: 'Предыдущая ошибка',
    };

    const state = ingredientsReducer(
      previousState,
      fetchIngredients.pending(requestId, undefined)
    );

    expect(state).toEqual({ ...initialState, status: 'loading' });
  });

  it('сохраняет ингредиенты после успешного запроса', (): void => {
    const state = ingredientsReducer(
      { ...initialState, status: 'loading' },
      fetchIngredients.fulfilled([ingredient], requestId, undefined)
    );

    expect(state).toEqual({
      ingredients: [ingredient],
      status: 'succeeded',
      error: null,
    });
  });

  it('сохраняет сообщение об ошибке при отклонении запроса', (): void => {
    const state = ingredientsReducer(
      { ...initialState, status: 'loading' },
      fetchIngredients.rejected(new Error('Ошибка сети'), requestId, undefined)
    );

    expect(state).toEqual({
      ingredients: [],
      status: 'failed',
      error: 'Ошибка сети',
    });
  });
});
