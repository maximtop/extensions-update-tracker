/**
 * @file Pixel sizes shared by the captures, the templates and the PNG checks.
 */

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

export const SCREENSHOT_SIZE: Size = { width: 1280, height: 800 };
export const SMALL_TILE_SIZE: Size = { width: 440, height: 280 };
export const MARQUEE_SIZE: Size = { width: 1400, height: 560 };

/**
 * Pixels a capture has per pixel of the finished frame.
 */
export const CAPTURE_DENSITY = 2;

/**
 * Height of the caption band above the options page, in frame pixels.
 */
export const BAND_HEIGHT = 120;

/**
 * Box of the options page under the caption band, in frame pixels.
 */
export const UI_SLOT: Size = {
    width: SCREENSHOT_SIZE.width,
    height: SCREENSHOT_SIZE.height - BAND_HEIGHT,
};

/**
 * Magnification of the popup in the first frame.
 */
export const POPUP_ZOOM = 1.4;

/**
 * Width of the popup, as set by its stylesheet.
 */
export const POPUP_WIDTH = 380;
