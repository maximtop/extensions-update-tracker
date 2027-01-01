import { describe, expect, it } from 'vitest';

import { notificationFrame } from '../../../scripts/store-assets/templates';

describe('store image templates', () => {
    it('show markup characters in translated texts as plain text', () => {
        const caption = 'Before <b>& after';
        const notification = {
            title: 'Title <i>',
            message: 'A & B',
            enable: '<Enable>',
            uninstall: '&lt;',
        };
        const html = notificationFrame({ lang: 'en', caption, image: '' }, notification, '');
        const frame = new DOMParser().parseFromString(html, 'text/html');

        expect(frame.querySelector('h1')?.textContent).toBe(caption);
        for (const text of Object.values(notification)) {
            expect(frame.querySelector('.note')?.textContent).toContain(text);
        }
    });
});
