import {expect, test} from '@playwright/test';

const AUTH_EMULATOR = 'http://127.0.0.1:9099';

test.describe('Header on a phone', () => {
  test.beforeEach(async ({ page, request }) => {
    const email = `player-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
    const password = 'secret123';
    const signUp = await request.post(
      `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-key`,
      { data: { email, password, displayName: 'Player' } },
    );
    expect(signUp.ok()).toBe(true);

    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('button', { name: 'Bye!' })).toBeVisible();
  });

  for (const { width, height } of [{ width: 320, height: 568 }, { width: 375, height: 700 }, { width: 667, height: 375 }]) {
    test(`shows every header control and the whole board at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await expect(page.getByRole('link', { name: 'alfabet' })).toBeVisible();
      await expect(page.locator('app-card')).toHaveCount(18);

      for (const control of await page.locator('header a, header button').all()) {
        await expect(control).toBeInViewport({ ratio: 1 });
      }
      await expect(page.locator('app-deck')).toBeInViewport({ ratio: 1 });
    });
  }
});
