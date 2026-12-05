import { describe, expect, it } from '@jest/globals';

import burgerConstructorReducer, {
  addIngredient,
  clearConstructor,
  moveIngredient,
  removeIngredient,
} from './burgerConstructorSlice';
import { createOrder } from './orderSlice';

import type { TConstructorState, TIngredient, TOrder } from '@utils-types';

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

const bun: TIngredient = {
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

const secondBun: TIngredient = {
  ...bun,
  _id: 'bun-2',
  name: 'Другая булка',
  price: 120,
};

const filling: TIngredient = {
  ...bun,
  _id: 'main-1',
  name: 'Тестовая начинка',
  type: 'main',
  price: 80,
};

const sauce: TIngredient = {
  ...bun,
  _id: 'sauce-1',
  name: 'Тестовый соус',
  type: 'sauce',
  price: 30,
};

const createFilledConstructor = (): TConstructorState => {
  const stateWithBun = burgerConstructorReducer(initialState, addIngredient(bun));
  return burgerConstructorReducer(stateWithBun, addIngredient(filling));
};

describe('burgerConstructorSlice', (): void => {
  it('возвращает начальное состояние при неизвестном экшене', (): void => {
    expect(burgerConstructorReducer(undefined, { type: 'UNKNOWN' })).toEqual(
      initialState
    );
  });

  it('добавляет булку в поле bun, не добавляя её в начинки', (): void => {
    const action = addIngredient(bun);
    const state = burgerConstructorReducer(initialState, action);

    expect(state).toEqual({ bun: action.payload, ingredients: [] });
    expect(action.payload).toMatchObject(bun);
    expect(action.payload.id).toBeTruthy();
  });

  it('заменяет выбранную булку, сохраняя начинки', (): void => {
    const previousState = createFilledConstructor();
    const action = addIngredient(secondBun);
    const state = burgerConstructorReducer(previousState, action);

    expect(state.bun).toEqual(action.payload);
    expect(state.ingredients).toEqual(previousState.ingredients);
  });

  it('добавляет начинку в конструктор, сохраняя булку', (): void => {
    const previousState = burgerConstructorReducer(initialState, addIngredient(bun));
    const action = addIngredient(filling);
    const state = burgerConstructorReducer(previousState, action);

    expect(state.bun).toEqual(previousState.bun);
    expect(state.ingredients).toEqual([action.payload]);
    expect(action.payload).toMatchObject(filling);
  });

  it('добавляет одинаковые начинки с уникальными идентификаторами', (): void => {
    const firstAction = addIngredient(filling);
    const secondAction = addIngredient(filling);
    const previousState = burgerConstructorReducer(initialState, firstAction);
    const state = burgerConstructorReducer(previousState, secondAction);

    expect(state.ingredients).toEqual([firstAction.payload, secondAction.payload]);
    expect(state.ingredients.map((item) => item._id)).toEqual([
      filling._id,
      filling._id,
    ]);
    expect(firstAction.payload.id).not.toBe(secondAction.payload.id);
  });

  it('удаляет только выбранную начинку по её уникальному id', (): void => {
    const firstAction = addIngredient(filling);
    const secondAction = addIngredient(filling);
    const stateWithBun = burgerConstructorReducer(initialState, addIngredient(bun));
    const stateWithFirst = burgerConstructorReducer(stateWithBun, firstAction);
    const previousState = burgerConstructorReducer(stateWithFirst, secondAction);
    const state = burgerConstructorReducer(
      previousState,
      removeIngredient(firstAction.payload.id)
    );

    expect(state.bun).toEqual(previousState.bun);
    expect(state.ingredients).toEqual([secondAction.payload]);
  });

  it('перемещает начинку на новую позицию', (): void => {
    const previousState = burgerConstructorReducer(
      createFilledConstructor(),
      addIngredient(sauce)
    );
    const state = burgerConstructorReducer(
      previousState,
      moveIngredient({ fromIndex: 0, toIndex: 1 })
    );

    expect(state.ingredients).toEqual([
      previousState.ingredients[1],
      previousState.ingredients[0],
    ]);
    expect(state.bun).toEqual(previousState.bun);
  });

  it('не изменяет конструктор при некорректных индексах перемещения', (): void => {
    const previousState = createFilledConstructor();

    expect(
      burgerConstructorReducer(
        previousState,
        moveIngredient({ fromIndex: 0, toIndex: -1 })
      )
    ).toEqual(previousState);
    expect(
      burgerConstructorReducer(
        previousState,
        moveIngredient({ fromIndex: 1, toIndex: 0 })
      )
    ).toEqual(previousState);
  });

  it('очищает булку и начинки по экшену clearConstructor', (): void => {
    const state = burgerConstructorReducer(
      createFilledConstructor(),
      clearConstructor()
    );

    expect(state).toEqual(initialState);
  });

  it('очищает конструктор после успешного создания заказа', (): void => {
    const ingredientIds = [bun._id, filling._id, bun._id];
    const order: TOrder = {
      _id: 'order-1',
      number: 12345,
      name: 'Тестовый бургер',
      status: 'done',
      ingredients: ingredientIds,
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-01T10:00:00.000Z',
    };

    const state = burgerConstructorReducer(
      createFilledConstructor(),
      createOrder.fulfilled(order, 'order-request', ingredientIds)
    );

    expect(state).toEqual(initialState);
  });
});
