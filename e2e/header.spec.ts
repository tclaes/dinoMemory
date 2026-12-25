import {expect, Page, test} from '@playwright/test';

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

  const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
  const menu = (page: Page) => page.getByRole('dialog', { name: 'Menu' });

  for (const { width, height } of [{ width: 320, height: 568 }, { width: 375, height: 700 }]) {
    test(`shows one header row, the whole board and every control in the menu at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await expect(menuButton(page)).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: 'Memory!' })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: 'alfabet' })).toBeHidden();
      await expect(page.getByRole('button', { name: 'Bye!' })).toBeHidden();
      await expect(page.locator('app-card')).toHaveCount(18);
      await expect(page.locator('app-deck')).toBeInViewport({ ratio: 1 });
      expect((await page.locator('header').boundingBox())!.height).toBeLessThan(80);

      await menuButton(page).click();
      await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused();
      await expect(menu(page).getByRole('link', { name: 'dinos' })).toHaveCSS('text-decoration-line', 'underline');
      await expect(menu(page).getByRole('link')).toHaveText(['frameworks', 'dinos', 'alfabet', 'Your profile']);
      for (const control of await menu(page).locator('a, button').all()) {
        await expect(control).toBeInViewport({ ratio: 1 });
      }
      expect(await menu(page).boundingBox()).toEqual({ x: 0, y: 0, width, height });
    });
  }

  test('switches from the menu to the full header above 640px', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 700 });
    await expect(menuButton(page)).toBeVisible();

    for (const { width, height } of [{ width: 641, height: 700 }, { width: 667, height: 375 }]) {
      await page.setViewportSize({ width, height });
      await expect(menuButton(page)).toHaveCount(0);
      await expect(page.locator('app-card')).toHaveCount(18);
      for (const control of await page.locator('header a, header button').all()) {
        await expect(control).toBeInViewport({ ratio: 1 });
      }
      await expect(page.locator('app-deck')).toBeInViewport({ ratio: 1 });
    }
  });

  test('scrolls the menu when it does not fit', async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 320 });
    await menuButton(page).click();

    await page.getByRole('button', { name: 'Bye!' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Bye!' })).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'Close menu' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Close menu' })).toBeInViewport({ ratio: 1 });
  });

  test('opens a deck and signs out from the menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await menuButton(page).click();
    await page.getByRole('link', { name: 'alfabet' }).click();
    await expect(menu(page)).toBeHidden();
    await expect(page).toHaveURL(/\/game\/alfabet$/);

    await menuButton(page).click();
    await expect(page.getByRole('link', { name: 'alfabet' })).toHaveAttribute('aria-current', 'page');
    await page.getByRole('button', { name: 'Bye!' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(menu(page)).toHaveCount(0);
  });

  test('keeps the game and its timer going while the menu is open', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    const image = await page.locator('app-card img').first().getAttribute('alt');
    const pair = page.locator('app-card').filter({ has: page.getByAltText(image!, { exact: true }) });
    await pair.nth(0).getByRole('button', { name: 'Flip card' }).click();
    await pair.nth(1).getByRole('button', { name: 'Flip card' }).click();
    await expect(page.locator('app-card.matched')).toHaveCount(2);
    await expect(page.locator('app-timer')).toContainText('00:01');

    await menuButton(page).click();
    await expect(page.locator('app-timer')).toContainText('00:03');
    // The page behind the menu is inert: tabbing past the last item must not reach it.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement === document.body
        || !!document.activeElement?.closest('dialog'))).toBe(true);
    }
    await page.keyboard.press('Escape');

    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
    await expect(page.locator('app-card.matched')).toHaveCount(2);
    await expect(page.locator('app-clicks')).toContainText('1 tries');
    expect(await page.locator('app-timer').textContent()).toMatch(/00:0[3-9]/);
  });

  test('closes the menu when the phone is turned sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await menuButton(page).click();
    await expect(menu(page)).toBeVisible();

    await page.setViewportSize({ width: 700, height: 375 });
    await expect(menu(page)).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'alfabet' })).toBeVisible();

    await page.setViewportSize({ width: 375, height: 700 });
    await expect(menuButton(page)).toBeVisible();
    await expect(menu(page)).toBeHidden();
  });
});
