import fs from 'fs';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { CAPTIONS } from '../../../scripts/store-assets/captions';

const LOCALES_DIR = path.join(import.meta.dirname, '../../../src/_locales');

describe('store screenshot captions', () => {
    it('cover exactly the locales of the extension', () => {
        const locales = fs.readdirSync(LOCALES_DIR, { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map((entry) => entry.name);

        expect(Object.keys(CAPTIONS).sort()).toEqual(locales.sort());
    });
});
