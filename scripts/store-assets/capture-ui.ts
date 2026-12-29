/**
 * @file Captures the real UI of the built extension for one locale.
 *
 * Every capture is taken at exactly twice the pixel size of the box it occupies
 * in the finished frame and is drawn at half. A clean 2:1 reduction keeps glyph
 * stems and 1px hairlines sharp.
 */

import { type Browser, type Page } from 'playwright';

import { DEFAULT_SETTINGS, ThemeMode } from '../../src/common/types/settings-types';

import { buildDemoExtensionsInfo, buildDemoStorage, FROZEN_NOW_MS } from './demo-data';
import { installMockExtensionApi, type MessageCatalog } from './mock-extension-api';

import type { Size } from './render';

/**
 * Pixels a capture has per pixel of the finished frame.
 */
export const CAPTURE_DENSITY = 2;

/**
 * Box of the options page under the caption band, in frame pixels.
 */
export const UI_SLOT = { width: 1280, height: 680 };

/**
 * Magnification of the popup in the first frame.
 */
export const POPUP_ZOOM = 1.4;

/**
 * Width of the popup, as set by its stylesheet.
 */
export const POPUP_WIDTH = 380;

/**
 * The popup height is content-driven. A multiple of this many CSS pixels gives
 * an even number of capture pixels at the popup zoom.
 */
const POPUP_HEIGHT_STEP = 15;

/**
 * Magnification of the updates list and of the dark theme frame.
 */
const LIST_ZOOM = 4 / 3;

/**
 * Magnification of the settings frame.
 */
const SETTINGS_ZOOM = 2;

/**
 * The UI captures of one locale.
 */
export interface UiCaptures {
    /**
     * Toolbar popup.
     */
    popup: Buffer;

    /**
     * Updates page with the version history.
     */
    history: Buffer;

    /**
     * Auto-disable setting.
     */
    settings: Buffer;

    /**
     * Updates page in the dark theme, all extensions collapsed.
     */
    dark: Buffer;
}

/**
 * What to capture from and in which language.
 */
export interface CaptureSource {
    /**
     * Browser the pages are opened in.
     */
    browser: Browser;

    /**
     * Base URL of the served build.
     */
    origin: string;

    /**
     * Catalog of the locale.
     */
    messages: MessageCatalog;

    /**
     * BCP 47 tag of the locale.
     */
    lang: string;

    /**
     * Extension version.
     */
    version: string;
}

/**
 * How to open one page.
 */
interface PageSpec {
    /**
     * Page path relative to the build.
     */
    path: string;

    /**
     * Magnification of the UI in the finished frame.
     */
    zoom: number;

    /**
     * Viewport in CSS pixels.
     */
    viewport: Size;

    /**
     * Color theme chosen in the settings.
     */
    theme: ThemeMode.Light | ThemeMode.Dark;

    /**
     * Whether the auto-disable setting is on.
     */
    autoDisable?: boolean;
}

/**
 * Viewport that fills the UI slot at the given magnification.
 *
 * @param zoom Magnification.
 *
 * @returns Viewport in CSS pixels.
 */
const slotViewport = (zoom: number): Size => {
    return { width: UI_SLOT.width / zoom, height: UI_SLOT.height / zoom };
};

/**
 * Opens a built page with the mocked extension APIs, takes one screenshot of it
 * and closes it.
 *
 * @param source Build and locale.
 * @param spec Page to open.
 * @param prepare Brings the page into the state to capture.
 *
 * @returns PNG of the viewport.
 *
 * @throws When the page reports an uncaught error.
 */
const capturePage = async (
    source: CaptureSource,
    spec: PageSpec,
    prepare: (page: Page) => Promise<void>,
): Promise<Buffer> => {
    const context = await source.browser.newContext({
        deviceScaleFactor: CAPTURE_DENSITY * spec.zoom,
        viewport: spec.viewport,
        colorScheme: spec.theme,
        locale: source.lang,
    });

    try {
        await context.clock.setFixedTime(FROZEN_NOW_MS);
        // tsx keeps function names through a `__name` helper, which the shim's
        // serialized source calls and the page does not have.
        await context.addInitScript('globalThis.__name = (value) => value;');
        await context.addInitScript(installMockExtensionApi, {
            messages: source.messages,
            storage: buildDemoStorage(),
            extensionsInfo: buildDemoExtensionsInfo(),
            settings: {
                ...DEFAULT_SETTINGS,
                security: { autoDisableOnUpdate: spec.autoDisable ?? false },
                appearance: { theme: spec.theme },
            },
            nowMs: FROZEN_NOW_MS,
            lang: source.lang,
            version: source.version,
        });

        const page = await context.newPage();
        const errors: Error[] = [];
        page.on('pageerror', (error) => {
            errors.push(error);
        });

        await page.goto(`${source.origin}/${spec.path}`, { waitUntil: 'networkidle' });
        await page.waitForSelector('#root > *');
        // Picks the CJK glyph variants of the captured language.
        await page.evaluate((lang) => {
            document.documentElement.lang = lang;
        }, source.lang);
        // The sticky masthead would cover the rows the page is scrolled to.
        await page.addStyleTag({ content: '.topnav { position: static !important; }' });
        await prepare(page);

        const png = await page.screenshot({ animations: 'disabled' });
        if (errors.length > 0) {
            throw new AggregateError(errors, `${spec.path} (${source.lang}) failed`);
        }
        return png;
    } finally {
        await context.close();
    }
};

/**
 * Scrolls so that an element starts `offset` pixels below the top edge.
 *
 * @param page Page to scroll.
 * @param selector Element to scroll to.
 * @param index Which of the matching elements.
 * @param offset Space left above it.
 */
const scrollToElement = async (page: Page, selector: string, index: number, offset: number): Promise<void> => {
    await page.locator(selector).nth(index).evaluate((element, top) => {
        window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - top);
    }, offset);
};

/**
 * Captures the four UI states shown in the screenshots.
 *
 * @param source Build and locale.
 *
 * @returns The captures.
 */
export const captureUi = async (source: CaptureSource): Promise<UiCaptures> => {
    const popup = await capturePage(
        source,
        {
            path: 'popup.html',
            zoom: POPUP_ZOOM,
            viewport: { width: POPUP_WIDTH, height: 200 },
            theme: ThemeMode.Light,
        },
        async (page) => {
            const height = await page.evaluate(() => document.documentElement.scrollHeight);
            await page.setViewportSize({
                width: POPUP_WIDTH,
                height: Math.ceil(height / POPUP_HEIGHT_STEP) * POPUP_HEIGHT_STEP,
            });
        },
    );

    const history = await capturePage(
        source,
        {
            path: 'options.html',
            zoom: LIST_ZOOM,
            viewport: slotViewport(LIST_ZOOM),
            theme: ThemeMode.Light,
        },
        async (page) => {
            // One extension's card fits the frame; the full list is cut mid-row.
            await page.locator('#extension-search').fill('Vaultwise');
            await page.evaluate(() => {
                (document.activeElement as HTMLElement | null)?.blur();
            });
            // The filtered page is too short to scroll the search field to the top
            // without extra room below it.
            await page.addStyleTag({ content: 'body { padding-bottom: 100vh; }' });
            await scrollToElement(page, '.control-rail', 0, 24);
        },
    );

    const settings = await capturePage(
        source,
        {
            path: 'options.html#settings',
            zoom: SETTINGS_ZOOM,
            viewport: slotViewport(SETTINGS_ZOOM),
            theme: ThemeMode.Light,
            autoDisable: true,
        },
        async (page) => {
            // Only the update protection section belongs in the frame.
            await page.addStyleTag({
                content: '.settings-section:nth-of-type(2) ~ .settings-section { visibility: hidden; }',
            });
            await scrollToElement(page, '.settings-section', 1, -2);
        },
    );

    const dark = await capturePage(
        source,
        {
            path: 'options.html',
            zoom: LIST_ZOOM,
            viewport: slotViewport(LIST_ZOOM),
            theme: ThemeMode.Dark,
        },
        async (page) => {
            for (const toggle of await page.locator('.group-toggle').all()) {
                await toggle.click();
            }
            await page.evaluate(() => {
                (document.activeElement as HTMLElement | null)?.blur();
            });
            await page.mouse.move(0, 0);
            await scrollToElement(page, '.summary-rail', 0, 0);
        },
    );

    return {
        popup,
        history,
        settings,
        dark,
    };
};
