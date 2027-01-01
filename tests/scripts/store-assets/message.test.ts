import { describe, expect, it } from 'vitest';

import { message } from '../../../scripts/store-assets/message';

const messages = {
    updated: { message: '%name% updated from %old% to %new%' },
};

describe('message', () => {
    it('fills in the placeholders', () => {
        expect(message(messages, 'updated', { name: 'Demo', old: '1.0', new: '1.1' }))
            .toBe('Demo updated from 1.0 to 1.1');
    });

    it('keeps the marker of a placeholder without a value', () => {
        expect(message(messages, 'updated', { name: 'Demo', old: '1.0' })).toBe('Demo updated from 1.0 to %new%');
    });

    it('throws for a key that the catalog does not have', () => {
        expect(() => message(messages, 'missing')).toThrow('Message "missing" is missing');
    });
});
