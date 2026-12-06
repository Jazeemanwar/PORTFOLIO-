import { expect, test } from '@playwright/test';

test.describe('3D Portfolio Core Flows', () => {
  test('navigates sections, toggles 2D mode, and verifies contact links', async ({ page }) => {
    await page.goto('/');

    // Switch to 2D mode for deterministic DOM verification across headless runners
    await page.getByRole('button', { name: '2D' }).click();
    await expect(page.getByText('2D Accessible View')).toBeVisible();

    // Jump to Projects section via navbar
    await page.getByRole('button', { name: 'Projects' }).first().click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#section-projects')).toBeVisible();

    // Verify Contact links exist
    await page.getByRole('button', { name: 'Contact' }).first().click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
  });
});
