import { describe, expect, it } from 'vitest';

import { assertPng } from '../../../scripts/store-assets/render';

const RGB = 2;
const RGBA = 6;

const pngHeader = (width: number, height: number, depth: number, colorType: number): Buffer => {
    const png = Buffer.alloc(33);
    png.writeUInt32BE(width, 16);
    png.writeUInt32BE(height, 20);
    png.writeUInt8(depth, 24);
    png.writeUInt8(colorType, 25);
    return png;
};

describe('assertPng', () => {
    const size = { width: 1280, height: 800 };

    it('accepts a 24-bit RGB image of the expected size', () => {
        expect(() => assertPng(pngHeader(1280, 800, 8, RGB), size, 'frame')).not.toThrow();
    });

    it.each([
        ['width', pngHeader(1279, 800, 8, RGB)],
        ['height', pngHeader(1280, 801, 8, RGB)],
        ['bit depth', pngHeader(1280, 800, 16, RGB)],
        ['alpha channel', pngHeader(1280, 800, 8, RGBA)],
    ])('rejects a wrong %s', (_difference, png) => {
        expect(() => assertPng(png, size, 'frame')).toThrow('frame: PNG');
    });
});
