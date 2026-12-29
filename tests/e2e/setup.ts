import type { Page } from '@playwright/test';

/**
 * Setup console monitoring for a page
 *
 * @param page The Playwright page to monitor for console errors.
 */
export function setupConsoleErrorDetection(page: Page) {
    const errors: string[] = [];

    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            errors.push(msg.text());
        }
    });

    page.on('pageerror', (error: Error) => {
        errors.push(error.message);
    });

    return {
        getErrors: () => errors,
        hasErrors: () => errors.length > 0,
    };
}
