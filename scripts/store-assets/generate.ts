/**
 * @file Generates the Chrome Web Store images into `store-assets/out/`.
 *
 * Run it with `pnpm store-assets`, which builds the release bundle first: the
 * screenshots are captures of that bundle.
 */

import fs from 'fs/promises';
import path from 'path';

import { chromium, type Browser } from '@playwright/test';

import {
    Browser as TargetBrowser,
    BROWSERS_CONF,
    BUILD_PATH,
    BuildTargetEnv,
    ENV_CONF,
} from '../build/constants';

import { CAPTIONS } from './captions';
import { captureUi } from './capture-ui';
import { FEATURED_EXTENSION, latestUpdate } from './demo-data';
import { message, type MessageCatalog } from './message';
import { assertPng, renderFrame } from './render';
import {
    CAPTURE_DENSITY,
    MARQUEE_SIZE,
    POPUP_WIDTH,
    POPUP_ZOOM,
    SCREENSHOT_SIZE,
    SMALL_TILE_SIZE,
    UI_SLOT,
    type Size,
} from './sizes';
import { startStaticServer } from './static-server';
import {
    bandFrame,
    marquee,
    notificationFrame,
    popupFrame,
    smallTile,
} from './templates';

const REPO_ROOT = path.join(import.meta.dirname, '../..');
const BUILD_DIR = path.join(
    BUILD_PATH,
    ENV_CONF[BuildTargetEnv.Release].outputPath,
    BROWSERS_CONF[TargetBrowser.Chrome].buildDir,
);
const LOCALES_DIR = path.join(REPO_ROOT, 'src/_locales');
const ICONS_DIR = path.join(REPO_ROOT, 'src/assets/icons');
const OUTPUT_DIR = path.join(REPO_ROOT, 'store-assets/out');

/**
 * Collects the images of a run, which replace the output directory only when
 * the whole set is complete.
 */
const STAGING_DIR = path.join(REPO_ROOT, 'store-assets/out.tmp');

/**
 * Locale whose screenshots also fill the global slots of the listing.
 */
const GLOBAL_LOCALE = 'en';

/**
 * Lines the first caption may take when it has no manual breaks.
 */
const POPUP_CAPTION_LINES = 4;

/**
 * Writes one image of the new set.
 *
 * @param file Path relative to the output directory.
 * @param png Image.
 */
const save = async (file: string, png: Buffer): Promise<void> => {
    const target = path.join(STAGING_DIR, file);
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
 * Captures the UI in one locale and composes its four screenshots.
 *
 * @param browser Browser to capture and render in.
 * @param origin Base URL of the served build.
 * @param icon Data URI of the extension icon.
 * @param locale Folder name in `src/_locales`.
 *
 * @throws When the locale has no captions.
 */
const generateLocale = async (
    browser: Browser,
    origin: string,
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
    });

    // A capture of any other size would be resampled when drawn into its box.
    const uiSize: Size = { width: UI_SLOT.width * CAPTURE_DENSITY, height: UI_SLOT.height * CAPTURE_DENSITY };
    assertPng(captures.history, uiSize, `${locale} history capture`);
    assertPng(captures.settings, uiSize, `${locale} settings capture`);
    assertPng(captures.dark, uiSize, `${locale} dark capture`);
    assertPng(
        captures.popup,
        {
            width: Math.round(POPUP_WIDTH * POPUP_ZOOM * CAPTURE_DENSITY),
            height: Math.round(captures.popupHeight * POPUP_ZOOM * CAPTURE_DENSITY),
        },
        `${locale} popup capture`,
    );

    const { previous, current } = latestUpdate(FEATURED_EXTENSION);
    const notification = {
        title: message(messages, 'notification_title'),
        message: message(messages, 'notification_message', {
            name: FEATURED_EXTENSION.name,
            old: previous,
            new: current,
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
    const icon = dataUrl(await fs.readFile(path.join(ICONS_DIR, 'icon-128.png')));
    const locales = (await fs.readdir(LOCALES_DIR, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();

    await fs.rm(STAGING_DIR, { recursive: true, force: true });

    const server = await startStaticServer(BUILD_DIR);
    try {
        const browser = await chromium.launch();
        try {
            for (const locale of locales) {
                await generateLocale(browser, server.origin, icon, locale);
            }

            const tile = 'small-tile-440x280.png';
            await save(tile, await renderFrame(browser, smallTile(icon), SMALL_TILE_SIZE, tile));

            const wide = 'marquee-1400x560.png';
            await save(wide, await renderFrame(browser, marquee(icon), MARQUEE_SIZE, wide));
        } finally {
            await browser.close();
        }
    } finally {
        await server.close();
    }

    await fs.rm(OUTPUT_DIR, { recursive: true, force: true });
    await fs.rename(STAGING_DIR, OUTPUT_DIR);

    console.log(`Store images written to ${path.relative(REPO_ROOT, OUTPUT_DIR)}/`);
};

await main();
