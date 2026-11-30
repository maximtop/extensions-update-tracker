/**
 * @file Applies the color theme to an extension page.
 *
 * The chosen theme lives in the user settings, which a page only receives after
 * an asynchronous round trip to the background service worker. A copy is kept in
 * localStorage so the page can restore the theme synchronously, before its first
 * paint, instead of flashing the wrong one.
 */

import { ThemeMode } from './types/settings-types';
import { getErrorMessage } from './utils/error';
import { Logger } from './utils/logger';

/**
 * Attribute on the root element that forces a theme (see theme.css).
 * Absent when the theme follows the browser.
 */
const THEME_ATTRIBUTE = 'data-theme';

/**
 * localStorage key holding the copy of the chosen theme.
 */
const THEME_CACHE_KEY = 'theme';

/**
 * Sets the theme on the current document.
 *
 * @param theme Theme to show.
 */
function setDocumentTheme(theme: ThemeMode): void {
    const root = document.documentElement;
    if (theme === ThemeMode.System) {
        root.removeAttribute(THEME_ATTRIBUTE);
    } else {
        root.setAttribute(THEME_ATTRIBUTE, theme);
    }
}

/**
 * Restores the theme from the local copy. Call it before the first render.
 * With no copy yet the page follows the browser.
 */
export function restoreTheme(): void {
    let cachedTheme: string | null;
    try {
        cachedTheme = localStorage.getItem(THEME_CACHE_KEY);
    } catch (error) {
        // The browser can deny site storage altogether (e.g. cookies blocked);
        // the theme is then applied once the settings arrive.
        Logger.warn(`Failed to read the cached theme: ${getErrorMessage(error)}`);
        return;
    }

    const theme = Object.values(ThemeMode).find((mode) => mode === cachedTheme);
    setDocumentTheme(theme ?? ThemeMode.System);
}

/**
 * Applies the theme from the user settings and refreshes the local copy.
 *
 * @param theme Theme chosen in the settings.
 */
export function applyTheme(theme: ThemeMode): void {
    setDocumentTheme(theme);
    try {
        localStorage.setItem(THEME_CACHE_KEY, theme);
    } catch (error) {
        Logger.warn(`Failed to cache the theme: ${getErrorMessage(error)}`);
    }
}
