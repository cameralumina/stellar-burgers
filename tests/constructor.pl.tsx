import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const bun = { id: 'mock-bun', name: 'Тестовая булка' };
const filling = { id: 'mock-main', name: 'Тестовая начинка' };
const orderNumber = 12345;
const accessToken = 'Bearer mock-access-token';
const refreshToken = 'mock-refresh-token';

const getIngredientLink = (page: Page, id: string): Locator =>
  page.locator(`a[href="/ingredients/${id}"]`);

const getConstructor = (page: Page): Locator =>
  page.locator('section').filter({
    has: page.getByRole('button', { name: 'Оформить заказ' }),
  });

const addIngredient = async (page: Page, id: string): Promise<void> => {
  const card = page.getByRole('listitem').filter({
    has: getIngredientLink(page, id),
  });

  await card.getByText('Добавить', { exact: true }).click();
};

const openConstructor = async (page: Page): Promise<void> => {
  await page.goto('/');
  await expect(getIngredientLink(page, bun.id)).toBeVisible();
};

test.use({ serviceWorkers: 'block' });

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    // Любой запрос к API без подходящей записи HAR будет прерван.
    await page.routeFromHAR('tests/hars/ingredients.har', {
      url: '**/api/**',
      notFound: 'abort',
    });
  });

  test('Добавляет верхнюю и нижнюю части булки в конструктор', async ({ page }) => {
    await openConstructor(page);
    await addIngredient(page, bun.id);

    const constructor = getConstructor(page);
    await expect(
      constructor.getByText(`${bun.name} (верх)`, { exact: true })
    ).toBeVisible();
    await expect(
      constructor.getByText(`${bun.name} (низ)`, { exact: true })
    ).toBeVisible();
    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      0
    );
  });

  test('Добавляет начинку в конструктор', async ({ page }) => {
    await openConstructor(page);
    await addIngredient(page, filling.id);

    const constructor = getConstructor(page);
    await expect(constructor.getByText(filling.name, { exact: true })).toBeVisible();
    await expect(constructor.getByText('Выберите начинку', { exact: true })).toHaveCount(
      0
    );
  });

  test('Открывает детали именно выбранного ингредиента', async ({ page }) => {
    await openConstructor(page);
    await getIngredientLink(page, filling.id).click();

    const modal = page.locator('#modals');
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();
    await expect(
      modal.getByRole('heading', { name: filling.name, exact: true })
    ).toBeVisible();
    await expect(
      modal.getByRole('heading', { name: bun.name, exact: true })
    ).toHaveCount(0);
    await expect(modal.getByText('Калории, ккал', { exact: true })).toBeVisible();
    const calories = modal.getByRole('listitem').filter({ hasText: 'Калории, ккал' });
    await expect(calories.getByText('125', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(`/ingredients/${filling.id}`);
  });

  test('Закрывает окно ингредиента по крестику', async ({ page }) => {
    await openConstructor(page);
    await getIngredientLink(page, bun.id).click();

    const modal = page.locator('#modals');
    await expect(
      modal.getByRole('heading', { name: bun.name, exact: true })
    ).toBeVisible();
    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).toBeEmpty();
    await expect(page).toHaveURL('/');
  });

  test('Закрывает окно ингредиента по клику на оверлей', async ({ page }) => {
    await openConstructor(page);
    await getIngredientLink(page, bun.id).click();

    const modal = page.locator('#modals');
    await expect(
      modal.getByRole('heading', { name: bun.name, exact: true })
    ).toBeVisible();
    // Оверлей является соседним элементом после содержимого модального окна.
    await modal
      .locator(':scope > div')
      .last()
      .click({ position: { x: 5, y: 5 } });

    await expect(modal).toBeEmpty();
    await expect(page).toHaveURL('/');
  });

  test('Оформляет заказ, очищает конструктор и закрывает окно заказа', async ({
    page,
    context,
  }) => {
    // Более специфичные маршруты регистрируются после общего HAR.
    await page.routeFromHAR('tests/hars/user.har', {
      url: '**/api/auth/user',
      notFound: 'abort',
    });
    await page.routeFromHAR('tests/hars/order.har', {
      url: '**/api/orders',
      notFound: 'abort',
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: encodeURIComponent(accessToken),
        url: 'http://localhost:4000/',
      },
    ]);
    await page.addInitScript((token) => {
      localStorage.setItem('refreshToken', token);
    }, refreshToken);

    await openConstructor(page);
    await expect(page.getByText('Тестовый пользователь', { exact: true })).toBeVisible();
    await addIngredient(page, bun.id);
    await addIngredient(page, filling.id);

    const constructor = getConstructor(page);
    await expect(
      constructor.getByText(`${bun.name} (верх)`, { exact: true })
    ).toBeVisible();
    await expect(constructor.getByText(filling.name, { exact: true })).toBeVisible();

    const orderRequest = page.waitForRequest(
      (request) => request.method() === 'POST' && request.url().endsWith('/api/orders')
    );
    await constructor.getByRole('button', { name: 'Оформить заказ' }).click();
    const request = await orderRequest;

    expect((await request.allHeaders()).authorization).toBe(accessToken);
    expect(request.postData()).toBe(
      JSON.stringify({ ingredients: [bun.id, filling.id, bun.id] })
    );

    const modal = page.locator('#modals');
    await expect(
      modal.getByRole('heading', { name: String(orderNumber), exact: true })
    ).toBeVisible();
    await expect(modal.getByText('идентификатор заказа', { exact: true })).toBeVisible();

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );
    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();
    await expect(constructor.getByText(filling.name, { exact: true })).toHaveCount(0);
    await expect(
      constructor.getByText(`${bun.name} (верх)`, { exact: true })
    ).toHaveCount(0);
    await expect(
      constructor.getByText(`${bun.name} (низ)`, { exact: true })
    ).toHaveCount(0);

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeEmpty();
  });
});
