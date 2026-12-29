/**
 * @file Renders a template to a PNG of the exact size the store expects.
 */

import { type Browser, type Page } from 'playwright';

const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;
const PNG_DEPTH_OFFSET = 24;
const PNG_COLOR_TYPE_OFFSET = 25;

/**
 * PNG color types: 24-bit RGB.
 */
export enum PngColor {
    Rgb = 2,
}

/**
 * Pixel dimensions.
 */
export interface Size {
    /**
     * Width in pixels.
     */
    width: number;

    /**
     * Height in pixels.
     */
    height: number;
}

/**
 * Checks the dimensions and color mode in a PNG header.
 *
 * @param png File contents.
 * @param size Required dimensions.
 * @param color Required color type, at 8 bits per channel.
 * @param label Name used in the error.
 *
 * @throws When the header differs.
 */
export const assertPng = (png: Buffer, size: Size, color: PngColor, label: string): void => {
    const actual = [
        png.readUInt32BE(PNG_WIDTH_OFFSET),
        png.readUInt32BE(PNG_HEIGHT_OFFSET),
        png.readUInt8(PNG_DEPTH_OFFSET),
        png.readUInt8(PNG_COLOR_TYPE_OFFSET),
    ].join('/');
    const expected = [size.width, size.height, 8, color].join('/');
    if (actual !== expected) {
        throw new Error(`${label}: PNG width/height/depth/color is ${actual}, expected ${expected}`);
    }
};

/**
 * Shrinks the title marked `data-fit` until it fits and checks that nothing
 * marked `data-inside` leaves the canvas.
 *
 * @param page Rendered frame.
 * @param maxLines Lines the title may take.
 *
 * @returns Description of what does not fit, or `null`.
 */
const fitFrame = async (page: Page, maxLines: number): Promise<string | null> => {
    return page.evaluate((lines) => {
        const title = document.querySelector<HTMLElement>('[data-fit]');
        if (title) {
            const box = title.parentElement!;
            const boxStyle = getComputedStyle(box);
            const room = box.clientWidth - parseFloat(boxStyle.paddingLeft) - parseFloat(boxStyle.paddingRight);
            let size = parseFloat(getComputedStyle(title).fontSize);
            for (;;) {
                const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
                if (title.scrollWidth <= room && Math.round(title.offsetHeight / lineHeight) <= lines) {
                    break;
                }
                if (size <= Number(title.dataset.fit)) {
                    return `title "${title.textContent}" does not fit at ${size}px`;
                }
                size -= 2;
                title.style.fontSize = `${size}px`;
            }
        }

        const outside = [...document.querySelectorAll('[data-inside]')].find((element) => {
            const rect = element.getBoundingClientRect();
            return rect.right > window.innerWidth || rect.bottom > window.innerHeight;
        });
        return outside ? `.${outside.className} leaves the canvas` : null;
    }, maxLines);
};

/**
 * Renders a frame and verifies the result.
 *
 * @param browser Browser to render in.
 * @param html Frame document.
 * @param size Target dimensions.
 * @param label Name used in errors.
 * @param maxLines Lines the frame's title may take.
 *
 * @returns 24-bit PNG.
 *
 * @throws When content does not fit the frame.
 */
export const renderFrame = async (
    browser: Browser,
    html: string,
    size: Size,
    label: string,
    maxLines = 1,
): Promise<Buffer> => {
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
    try {
        await page.setContent(html, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const problem = await fitFrame(page, maxLines);
        if (problem) {
            throw new Error(`${label}: ${problem}`);
        }
        const png = await page.screenshot();
        assertPng(png, size, PngColor.Rgb, label);
        return png;
    } finally {
        await page.close();
    }
};
