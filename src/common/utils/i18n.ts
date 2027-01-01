/**
 * @file Exposes translation helpers backed by `@adguard/translate`.
 */

import { translate, type I18nInterface, type Locale } from '@adguard/translate';
import browser from 'webextension-polyfill';

const BASE_LOCALE: Locale = 'en';

/**
 * Reads a message of the catalog the browser loaded
 *
 * @param key The message key in messages.json
 *
 * @returns The raw message
 */
function getMessage(key: string): string {
    return browser.i18n.getMessage(key);
}

const i18nInterface: I18nInterface = {
    getMessage,
    // Plural forms must follow the language of the loaded messages. The browser UI language can differ:
    // Firefox picks the catalog from its whole language list. So each catalog names its own locale.
    // Safe assertion: the value comes from a bundled catalog, and the tests check it for every folder
    getUILanguage: () => getMessage('common_locale_id') as Locale,
    // chrome.i18n falls back to the default locale on its own,
    // so base-locale lookups go through the same call
    getBaseMessage: getMessage,
    getBaseUILanguage: () => BASE_LOCALE,
};

const translator = translate.createTranslator(i18nInterface);

/**
 * Values substituted into `%placeholder%` markers of a message
 */
type TranslationParams = Record<string, string | number>;

/**
 * Get a translated message, substituting `%placeholder%` parameters
 *
 * @param key The message key in messages.json
 * @param params Optional named values for `%placeholder%` markers
 *
 * @returns The translated message
 */
export function t(key: string, params?: TranslationParams): string {
    return translator.getMessage(key, params);
}

/**
 * Get the plural form of a translated message for the given number.
 * Message forms are separated with `|`; the number is available as `%count%`
 *
 * @param key The message key in messages.json
 * @param count The number selecting the plural form
 * @param params Optional named values for additional `%placeholder%` markers
 *
 * @returns The translated message in the correct plural form
 */
export function tPlural(key: string, count: number, params?: TranslationParams): string {
    return translator.getPlural(key, count, params);
}
