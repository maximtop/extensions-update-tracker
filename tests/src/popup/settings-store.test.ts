import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { MessageSender } from '../../../src/common/messaging/message-sender';
import { applyTheme } from '../../../src/common/theme';
import { DEFAULT_SETTINGS, ThemeMode } from '../../../src/common/types/settings-types';
import { SettingsStore } from '../../../src/popup/stores/settings-store/SettingsStore';

import type { UserSettings } from '../../../src/common/types/settings-types';

const THEME_ATTRIBUTE = 'data-theme';

describe('popup SettingsStore', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    });

    it('shows the theme saved in the settings', async () => {
        const settings: UserSettings = { ...DEFAULT_SETTINGS, appearance: { theme: ThemeMode.Dark } };
        vi.spyOn(MessageSender, 'send').mockResolvedValue(settings);

        await new SettingsStore().loadSettings();

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });

    it('keeps the restored theme when the background page does not answer', async () => {
        applyTheme(ThemeMode.Dark);
        vi.spyOn(MessageSender, 'send').mockRejectedValue(
            new Error('Could not establish connection. Receiving end does not exist.'),
        );

        await new SettingsStore().loadSettings();

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });
});
