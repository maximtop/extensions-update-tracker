import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { MessageSender } from '../../../src/common/messaging/message-sender';
import { MessageType } from '../../../src/common/messaging/message-types';
import { applyTheme } from '../../../src/common/theme';
import { DEFAULT_SETTINGS, ThemeMode } from '../../../src/common/types/settings-types';
import { Logger } from '../../../src/common/utils/logger';
import { SettingsStore } from '../../../src/popup/stores/settings-store/SettingsStore';

import type { UserSettings } from '../../../src/common/types/settings-types';

const THEME_ATTRIBUTE = 'data-theme';

/**
 * Stands in for opening the popup, which creates the store.
 */
const openPopup = (): SettingsStore => {
    return new SettingsStore();
};

describe('popup SettingsStore', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    });

    it('loads the settings when the popup opens and shows the saved theme', async () => {
        const settings: UserSettings = { ...DEFAULT_SETTINGS, appearance: { theme: ThemeMode.Dark } };
        const send = vi.spyOn(MessageSender, 'send').mockResolvedValue(settings);

        openPopup();

        await vi.waitFor(() => {
            expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
        });
        expect(send).toHaveBeenCalledTimes(1);
        expect(send).toHaveBeenCalledWith({ type: MessageType.GetSettings });
    });

    it('keeps the restored theme when the background page does not answer', async () => {
        applyTheme(ThemeMode.Dark);
        vi.spyOn(MessageSender, 'send').mockRejectedValue(
            new Error('Could not establish connection. Receiving end does not exist.'),
        );
        const logError = vi.spyOn(Logger, 'error').mockImplementation(() => {});

        openPopup();

        // The failed load has been handled once it is logged
        await vi.waitFor(() => {
            expect(logError).toHaveBeenCalled();
        });
        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });
});
