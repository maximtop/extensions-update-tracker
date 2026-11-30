import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { applyTheme, restoreTheme } from '../../../src/common/theme';
import { ThemeMode } from '../../../src/common/types/settings-types';

const THEME_ATTRIBUTE = 'data-theme';

/**
 * Stands in for opening a page: the document starts without a theme, and only
 * what the previous page left in localStorage survives.
 */
const openNewPage = (): void => {
    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
};

describe('theme', () => {
    beforeEach(() => {
        localStorage.clear();
        openNewPage();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        openNewPage();
    });

    it.each([ThemeMode.Dark, ThemeMode.Light])('forces the %s theme on the page', (theme) => {
        applyTheme(theme);

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(theme);
    });

    it('lets the browser decide when the theme is System', () => {
        applyTheme(ThemeMode.Dark);

        applyTheme(ThemeMode.System);

        expect(document.documentElement.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
    });

    it.each([ThemeMode.Dark, ThemeMode.Light])('restores the %s theme on the next page', (theme) => {
        applyTheme(theme);
        openNewPage();

        restoreTheme();

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(theme);
    });

    it('follows the browser on the next page after switching back to System', () => {
        applyTheme(ThemeMode.Dark);
        applyTheme(ThemeMode.System);
        openNewPage();

        restoreTheme();

        expect(document.documentElement.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
    });

    it('follows the browser when no theme was ever applied', () => {
        restoreTheme();

        expect(document.documentElement.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
    });

    it('still opens the page when the browser denies storage access', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

        expect(() => restoreTheme()).not.toThrow();
        expect(document.documentElement.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
    });

    it('still applies the theme when the browser denies storage access', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

        applyTheme(ThemeMode.Dark);

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });
});
