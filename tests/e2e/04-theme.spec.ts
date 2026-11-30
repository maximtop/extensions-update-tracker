import { test, expect } from './fixtures';

import type { Page } from '@playwright/test';

/**
 * Midpoint of the 0-255 channel range: a page background below it is dark.
 */
const DARK_BRIGHTNESS_LIMIT = 128;

/**
 * How long to wait for a page to show the expected theme. Shorter than the
 * test timeout, so a wrong theme fails on its assertion.
 */
const THEME_TIMEOUT_MS = 10000;

/**
 * Reads how bright the page background is, from 0 (black) to 255 (white).
 * The color is painted onto a canvas because the computed value comes back in
 * whatever color space the stylesheet used.
 *
 * @param page Page to measure.
 */
const getBackgroundBrightness = (page: Page): Promise<number> => {
    return page.evaluate(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('2D canvas context is not available');
        }
        context.fillStyle = getComputedStyle(document.body).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const channels = Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
        return channels.reduce((sum, channel) => sum + channel, 0) / channels.length;
    });
};

/**
 * Waits until the page background is dark. Retries because the theme chosen in
 * the settings is applied once the page hears back from the service worker.
 *
 * @param page Page to check.
 */
const expectDarkPage = async (page: Page): Promise<void> => {
    await expect(async () => {
        expect(await getBackgroundBrightness(page)).toBeLessThan(DARK_BRIGHTNESS_LIMIT);
    }).toPass({ timeout: THEME_TIMEOUT_MS });
};

/**
 * Waits until the page background is light.
 *
 * @param page Page to check.
 */
const expectLightPage = async (page: Page): Promise<void> => {
    await expect(async () => {
        expect(await getBackgroundBrightness(page)).toBeGreaterThan(DARK_BRIGHTNESS_LIMIT);
    }).toPass({ timeout: THEME_TIMEOUT_MS });
};

/**
 * Test 4: Color theme
 * Verifies that the popup and the options page follow the browser by default
 * and keep a theme chosen in the settings.
 */
test.describe('Color theme', () => {
    test('should follow the browser until a theme is chosen', async ({ context, extensionId }) => {
        const optionsPage = await context.newPage();
        const popupPage = await context.newPage();

        await optionsPage.emulateMedia({ colorScheme: 'dark' });
        await popupPage.emulateMedia({ colorScheme: 'dark' });
        await optionsPage.goto(`chrome-extension://${extensionId}/options.html`);
        await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);

        await expectDarkPage(optionsPage);
        await expectDarkPage(popupPage);

        // The browser switches to light while the pages are open
        await optionsPage.emulateMedia({ colorScheme: 'light' });
        await popupPage.emulateMedia({ colorScheme: 'light' });

        await expectLightPage(optionsPage);
        await expectLightPage(popupPage);
    });

    test('should keep the dark theme chosen in the settings', async ({ context, extensionId }) => {
        const optionsPage = await context.newPage();
        await optionsPage.emulateMedia({ colorScheme: 'light' });
        await optionsPage.goto(`chrome-extension://${extensionId}/options.html#settings`);
        await expectLightPage(optionsPage);

        const darkOption = optionsPage.getByTestId('theme-option-dark');
        await darkOption.click();

        await expect(darkOption).toHaveAttribute('aria-pressed', 'true');
        await expectDarkPage(optionsPage);

        await optionsPage.reload();
        await expectDarkPage(optionsPage);
        await expect(optionsPage.getByTestId('theme-option-dark')).toHaveAttribute('aria-pressed', 'true');

        const popupPage = await context.newPage();
        await popupPage.emulateMedia({ colorScheme: 'light' });
        await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);
        await expectDarkPage(popupPage);
    });

    test('should keep the light theme in a dark browser', async ({ context, extensionId }) => {
        const optionsPage = await context.newPage();
        await optionsPage.emulateMedia({ colorScheme: 'dark' });
        await optionsPage.goto(`chrome-extension://${extensionId}/options.html#settings`);
        await expectDarkPage(optionsPage);

        await optionsPage.getByTestId('theme-option-light').click();
        await expectLightPage(optionsPage);

        const popupPage = await context.newPage();
        await popupPage.emulateMedia({ colorScheme: 'dark' });
        await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);
        await expectLightPage(popupPage);

        // Back to System: the pages follow the dark browser again
        await optionsPage.getByTestId('theme-option-system').click();
        await expectDarkPage(optionsPage);
    });
});
