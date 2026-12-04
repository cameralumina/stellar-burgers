import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '@services/store';

export const selectBurgerConstructor = (
  state: RootState
): RootState['burgerConstructor'] => state.burgerConstructor;

export const selectConstructorPrice = createSelector(
  [selectBurgerConstructor],
  ({ bun, ingredients }) =>
    (bun ? bun.price * 2 : 0) +
    ingredients.reduce((total, ingredient) => total + ingredient.price, 0)
);

export const selectIngredientsCounters = createSelector(
  [selectBurgerConstructor],
  ({ bun, ingredients }) => {
    const counters: Record<string, number> = {};

    ingredients.forEach((ingredient) => {
      counters[ingredient._id] = (counters[ingredient._id] ?? 0) + 1;
    });

    if (bun) {
      counters[bun._id] = 2;
    }

    return counters;
  }
);
