import { test, expect } from './fixtures';
import { setupConsoleErrorDetection } from './setup';

/**
 * Matches an unread count above zero.
 */
const NON_ZERO_COUNT = /^[1-9]\d*$/;

/**
 * How long the service worker may take to detect and save the installed extensions.
 */
const TRACKING_TIMEOUT_MS = 15000;

/**
 * Test 1: Install extension and verify no console errors
 * Checks that the extension loads without errors in:
 * - Options page
 * - Popup page
 */
test.describe('Basic Extension Functionality', () => {
    test('should install extension and load all pages without errors', async ({ context, extensionId }) => {
        console.log(`Extension ID: ${extensionId}`);
        expect(extensionId).toBeTruthy();

        // Open options page
        const optionsPage = await context.newPage();
        const optionsErrorDetector = setupConsoleErrorDetection(optionsPage);

        await optionsPage.goto(`chrome-extension://${extensionId}/options.html`);

        // A non-zero count means the page has loaded and rendered the tracked updates.
        // The check is soft so that a broken page still reports its console errors below.
        await expect.soft(optionsPage.getByTestId('unread-updates-count'))
            .toHaveText(NON_ZERO_COUNT, { timeout: TRACKING_TIMEOUT_MS });
        expect(optionsErrorDetector.getErrors()).toEqual([]);

        // Verify options page loaded correctly
        const optionsTitle = await optionsPage.title();
        expect(optionsTitle).toBeTruthy();

        // Check that main content is visible
        const header = optionsPage.locator('h1').first();
        await expect(header).toBeVisible();

        // Open popup page
        const popupPage = await context.newPage();
        const popupErrorDetector = setupConsoleErrorDetection(popupPage);

        await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);

        await expect.soft(popupPage.locator('.status-count')).toHaveText(NON_ZERO_COUNT);
        expect(popupErrorDetector.getErrors()).toEqual([]);

        console.log('✓ All pages loaded without errors');
    });
});
