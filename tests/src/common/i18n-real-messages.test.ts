/**
 * Tests the real translation pipeline end to end: actual `@adguard/translate`,
 * actual strings from src/_locales, no t() mocks. Guards against broken
 * placeholder substitution (e.g. a literal "%name%" leaking into a
 * notification) and wrong plural form selection per locale.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll,
    afterEach,
} from 'vitest';
import browser from 'webextension-polyfill';

import { t, tPlural } from '../../../src/common/utils/i18n';
import { formatTimeAgo } from '../../../src/common/utils/time';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = path.join(currentDir, '../../../src/_locales');

type Messages = Record<string, { message: string }>;

const loadLocale = (dir: string): Messages => {
    const file = path.join(LOCALES_DIR, dir, 'messages.json');
    return JSON.parse(fs.readFileSync(file, 'utf8'));
};

const LOCALE_DIRS = fs.readdirSync(LOCALES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

const PLURAL_KEYS = Object.entries(loadLocale('en'))
    .filter(([, { message }]) => message.includes('|'))
    .map(([key]) => key);

// Mutable state driving the browser.i18n stub below
let activeMessages: Messages = loadLocale('en');
let activeUiLanguage = 'en';

const useLocale = (dir: string, uiLanguage: string = dir) => {
    activeMessages = loadLocale(dir);
    activeUiLanguage = uiLanguage;
};

const originalGetMessage = browser.i18n.getMessage;
const originalGetUILanguage = browser.i18n.getUILanguage;

beforeAll(() => {
    // Replace the key-echoing stub from tests/setup.ts with one serving
    // the real locale files, so the full translate pipeline is exercised
    browser.i18n.getMessage = ((key: string): string => activeMessages[key]?.message ?? '');
    browser.i18n.getUILanguage = ((): string => activeUiLanguage);
});

afterAll(() => {
    browser.i18n.getMessage = originalGetMessage;
    browser.i18n.getUILanguage = originalGetUILanguage;
});

const minutesAgo = (m: number) => {
    return Date.now() - m * 60 * 1000;
};

afterEach(() => {
    useLocale('en');
});

describe('real i18n pipeline', () => {
    describe('notification messages (en)', () => {
        it('substitutes update notification placeholders', () => {
            expect(t('notification_message', { name: 'AdBlock', old: '1.0.0', new: '1.0.1' }))
                .toBe('AdBlock updated from 1.0.0 to 1.0.1');
        });

        it('substitutes first-install notification placeholders', () => {
            expect(t('notification_message_first_install', { name: 'AdBlock', version: '2.0.0' }))
                .toBe('AdBlock installed (version 2.0.0)');
        });

        it('substitutes aria label placeholders', () => {
            expect(t('options_update_item_aria_label_unread', { version: '1.2.3', time_ago: '5 minutes ago' }))
                .toBe('Version 1.2.3, unread, updated 5 minutes ago');
        });
    });

    describe('plural forms (en)', () => {
        it('selects singular and plural forms', () => {
            expect(tPlural('options_extension_card_update_count', 1)).toBe('1 update');
            expect(tPlural('options_extension_card_update_count', 5)).toBe('5 updates');
            expect(tPlural('options_extension_card_update_count', 0)).toBe('0 updates');
        });

        it('formats relative time', () => {
            expect(formatTimeAgo(minutesAgo(0))).toBe('just now');
            expect(formatTimeAgo(minutesAgo(1))).toBe('1 minute ago');
            expect(formatTimeAgo(minutesAgo(5))).toBe('5 minutes ago');
            expect(formatTimeAgo(minutesAgo(61))).toBe('1 hour ago');
            expect(formatTimeAgo(minutesAgo(3 * 24 * 60))).toBe('3 days ago');
        });
    });

    describe('plural forms (ru, 4 forms)', () => {
        it('selects one/few/many forms', () => {
            useLocale('ru');
            expect(tPlural('options_extension_card_update_count', 1)).toBe('1 обновление');
            expect(tPlural('options_extension_card_update_count', 2)).toBe('2 обновления');
            expect(tPlural('options_extension_card_update_count', 5)).toBe('5 обновлений');
            expect(tPlural('options_extension_card_update_count', 21)).toBe('21 обновление');
        });

        it('formats relative time with russian declensions', () => {
            useLocale('ru');
            expect(formatTimeAgo(minutesAgo(0))).toBe('только что');
            expect(formatTimeAgo(minutesAgo(1))).toBe('1 минуту назад');
            expect(formatTimeAgo(minutesAgo(2))).toBe('2 минуты назад');
            expect(formatTimeAgo(minutesAgo(5))).toBe('5 минут назад');
            expect(formatTimeAgo(minutesAgo(61))).toBe('1 час назад');
            expect(formatTimeAgo(minutesAgo(2 * 60))).toBe('2 часа назад');
        });

        it('substitutes notification placeholders', () => {
            useLocale('ru');
            expect(t('notification_message', { name: 'AdBlock', old: '1.0.0', new: '1.0.1' }))
                .toBe('AdBlock обновлено с 1.0.0 на 1.0.1');
        });
    });

    describe.each([
        {
            locale: 'uk',
            cards: ['1 оновлення', '2 оновлення', '5 оновлень'],
            minutes: ['1 хвилину тому', '2 хвилини тому', '5 хвилин тому'],
        },
        {
            locale: 'pl',
            cards: ['1 aktualizacja', '2 aktualizacje', '5 aktualizacji'],
            minutes: ['1 minutę temu', '2 minuty temu', '5 minut temu'],
        },
    ])('plural forms ($locale, 4 forms)', ({ locale, cards, minutes }) => {
        it('selects one/few/many forms', () => {
            useLocale(locale);
            expect([1, 2, 5].map((count) => tPlural('options_extension_card_update_count', count))).toEqual(cards);
            expect([1, 2, 5].map((count) => formatTimeAgo(minutesAgo(count)))).toEqual(minutes);
        });
    });

    describe('plural forms (2 forms)', () => {
        it.each([
            ['tr', '5 güncelleme'],
            ['zh_TW', '5 次更新'],
            ['id', '5 pembaruan'],
            ['vi', '5 bản cập nhật'],
        ])('formats a count in %s', (locale, expected) => {
            useLocale(locale);
            expect(tPlural('options_extension_card_update_count', 5)).toBe(expected);
        });
    });

    describe('bundled catalogs', () => {
        it.each(LOCALE_DIRS)('%s names its locale and resolves every plural key', (dir) => {
            useLocale(dir);
            expect(t('common_locale_id')).toBe(dir.toLowerCase());
            PLURAL_KEYS.forEach((key) => {
                [0, 1, 2, 5, 21, 22].forEach((count) => {
                    expect(tPlural(key, count)).not.toBe('');
                });
            });
        });

        it('takes plural rules from the loaded catalog, not from the browser UI language', () => {
            // Firefox with Czech first and Polish second loads the Polish catalog
            useLocale('pl', 'cs');
            expect(tPlural('options_extension_card_update_count', 2)).toBe('2 aktualizacje');
        });
    });

    describe('plural forms (ja, single form)', () => {
        it('uses the same form for any count', () => {
            useLocale('ja');
            expect(tPlural('options_extension_card_update_count', 0)).toBe('0件の更新');
            expect(tPlural('options_extension_card_update_count', 1)).toBe('1件の更新');
            expect(tPlural('options_extension_card_update_count', 7)).toBe('7件の更新');
        });
    });
});
