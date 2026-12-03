import type { RootState } from '@services/store';

export const selectIngredients = (
  state: RootState
): RootState['ingredients']['ingredients'] => state.ingredients.ingredients;

export const selectIngredientsStatus = (
  state: RootState
): RootState['ingredients']['status'] => state.ingredients.status;

export const selectIngredientsError = (state: RootState): string | null =>
  state.ingredients.error;
