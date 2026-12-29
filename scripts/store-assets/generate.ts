/**
 * @file Generates the Chrome Web Store images into `store-assets/out/`.
 *
 * Run it with `pnpm store-assets`, which builds the release bundle first: the
 * screenshots are captures of that bundle.
 */

import fs from 'fs/promises';
import path from 'path';

import { chromium, type Browser } from 'playwright';

import { CAPTIONS } from './captions';
import {
    CAPTURE_DENSITY,
    captureUi,
    POPUP_WIDTH,
    POPUP_ZOOM,
    UI_SLOT,
} from './capture-ui';
import {
    assertPng,
    PngColor,
    renderFrame,
    type Size,
} from './render';
import { startStaticServer } from './static-server';
import {
    bandFrame,
    marquee,
    notificationFrame,
    popupFrame,
    smallTile,
} from './templates';

import type { MessageCatalog } from './mock-extension-api';

const REPO_ROOT = path.join(import.meta.dirname, '../..');
const BUILD_DIR = path.join(REPO_ROOT, 'dist/release/chrome');
const LOCALES_DIR = path.join(REPO_ROOT, 'src/_locales');
const ICONS_DIR = path.join(REPO_ROOT, 'src/assets/icons');
const OUTPUT_DIR = path.join(REPO_ROOT, 'store-assets/out');

/**
 * Locale whose screenshots also fill the global slots of the listing.
 */
const GLOBAL_LOCALE = 'en';

const SCREENSHOT_SIZE = { width: 1280, height: 800 };

/**
 * Lines the first caption may take when it has no manual breaks.
 */
const POPUP_CAPTION_LINES = 4;

/**
 * Writes one image below the output directory.
 *
 * @param file Path relative to the output directory.
 * @param png Image.
 */
const save = async (file: string, png: Buffer): Promise<void> => {
    const target = path.join(OUTPUT_DIR, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, png);
};

/**
 * Turns a PNG into a data URI.
 *
 * @param png Image.
 *
 * @returns The data URI.
 */
const dataUrl = (png: Buffer): string => {
    return `data:image/png;base64,${png.toString('base64')}`;
};

/**
 * Returns a message with its `%placeholder%` markers filled in.
 *
 * @param messages Locale catalog.
 * @param key Message key.
 * @param values Placeholder values.
 *
 * @returns The message.
 *
 * @throws When the catalog has no such key.
 */
const message = (messages: MessageCatalog, key: string, values: Record<string, string> = {}): string => {
    const entry = messages[key];
    if (!entry) {
        throw new Error(`Message "${key}" is missing`);
    }
    return entry.message.replace(/%(\w+)%/g, (marker, name: string) => values[name] ?? marker);
};

/**
 * Captures the UI in one locale and composes its four screenshots.
 *
 * @param browser Browser to capture and render in.
 * @param origin Base URL of the served build.
 * @param version Extension version.
 * @param icon Data URI of the extension icon.
 * @param locale Folder name in `src/_locales`.
 *
 * @throws When the locale has no captions.
 */
const generateLocale = async (
    browser: Browser,
    origin: string,
    version: string,
    icon: string,
    locale: string,
): Promise<void> => {
    const captions = CAPTIONS[locale];
    if (!captions) {
        throw new Error(`No captions for locale "${locale}"`);
    }

    const lang = locale.replace('_', '-');
    const catalog = await fs.readFile(path.join(LOCALES_DIR, locale, 'messages.json'), 'utf8');
    const messages = JSON.parse(catalog) as MessageCatalog;
    const captures = await captureUi({
        browser,
        origin,
        messages,
        lang,
        version,
    });

    // A capture of any other size would be resampled when drawn into its box.
    const uiSize: Size = { width: UI_SLOT.width * CAPTURE_DENSITY, height: UI_SLOT.height * CAPTURE_DENSITY };
    assertPng(captures.history, uiSize, PngColor.Rgb, `${locale} history capture`);
    assertPng(captures.settings, uiSize, PngColor.Rgb, `${locale} settings capture`);
    assertPng(captures.dark, uiSize, PngColor.Rgb, `${locale} dark capture`);
    assertPng(
        captures.popup,
        { width: POPUP_WIDTH * POPUP_ZOOM * CAPTURE_DENSITY, height: captures.popup.readUInt32BE(20) },
        PngColor.Rgb,
        `${locale} popup capture`,
    );

    const notification = {
        title: message(messages, 'notification_title'),
        message: message(messages, 'notification_message', {
            name: 'Vaultwise Password Manager',
            old: '4.0.4',
            new: '4.1.0',
        }),
        enable: message(messages, 'notification_button_enable'),
        uninstall: message(messages, 'notification_button_uninstall'),
    };

    const manualLines = captions.popup.split('\n').length;
    const frames = [
        popupFrame({ lang, caption: captions.popup, image: dataUrl(captures.popup) }, icon),
        bandFrame({ lang, caption: captions.history, image: dataUrl(captures.history) }),
        notificationFrame(
            { lang, caption: captions.autoDisable, image: dataUrl(captures.settings) },
            notification,
            icon,
        ),
        bandFrame({ lang, caption: captions.darkTheme, image: dataUrl(captures.dark) }),
    ];

    for (const [index, html] of frames.entries()) {
        const name = `screenshot-${index + 1}.png`;
        const popupLines = manualLines > 1 ? manualLines : POPUP_CAPTION_LINES;
        const png = await renderFrame(
            browser,
            html,
            SCREENSHOT_SIZE,
            `${locale}/${name}`,
            index === 0 ? popupLines : 1,
        );
        await save(`locales/${locale}/${name}`, png);
        if (locale === GLOBAL_LOCALE) {
            await save(`global/${name}`, png);
        }
    }

    console.log(`  ${locale}: ${frames.length} screenshots`);
};

/**
 * Generates every store image.
 */
const main = async (): Promise<void> => {
    const { version } = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'package.json'), 'utf8')) as {
        version: string;
    };
    const icon = dataUrl(await fs.readFile(path.join(ICONS_DIR, 'icon-128.png')));
    const locales = (await fs.readdir(LOCALES_DIR, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();

    const server = await startStaticServer(BUILD_DIR);
    const browser = await chromium.launch();

    try {
        for (const locale of locales) {
            await generateLocale(browser, server.origin, version, icon, locale);
        }

        const tileSize = { width: 440, height: 280 };
        const tile = 'small-tile-440x280.png';
        await save(tile, await renderFrame(browser, smallTile(icon), tileSize, tile));

        const marqueeSize = { width: 1400, height: 560 };
        const wide = 'marquee-1400x560.png';
        await save(wide, await renderFrame(browser, marquee(icon), marqueeSize, wide));
    } finally {
        await browser.close();
        await server.close();
    }

    console.log(`Store images written to ${path.relative(REPO_ROOT, OUTPUT_DIR)}/`);
};

await main();
