import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { MessageSender } from '../../../src/common/messaging/message-sender';
import { MessageType } from '../../../src/common/messaging/message-types';
import { DEFAULT_SETTINGS, ThemeMode } from '../../../src/common/types/settings-types';
import { SettingsStore } from '../../../src/options/stores/settings-store';

import type { Message } from '../../../src/common/messaging/message-types';
import type { UserSettings } from '../../../src/common/types/settings-types';

const THEME_ATTRIBUTE = 'data-theme';

/**
 * Stands in for the background page: keeps the settings and answers the
 * settings messages the way the real handlers do.
 */
class FakeBackground {
    settings: UserSettings = DEFAULT_SETTINGS;

    readonly received: Message[] = [];

    handle = async (message: Message): Promise<unknown> => {
        this.received.push(message);
        switch (message.type) {
            case MessageType.GetSettings:
                return this.settings;
            case MessageType.UpdateSettings:
                this.settings = { ...this.settings, ...message.settings };
                return undefined;
            case MessageType.ResetSettings:
                this.settings = DEFAULT_SETTINGS;
                return undefined;
            default:
                throw new Error(`Unexpected message: ${message.type}`);
        }
    };
}

/**
 * Creates the store and waits for its initial settings load.
 */
const createLoadedStore = async (): Promise<SettingsStore> => {
    const store = new SettingsStore();
    await vi.waitFor(() => {
        expect(store.isLoading).toBe(false);
    });
    return store;
};

describe('options SettingsStore theme', () => {
    let background: FakeBackground;

    beforeEach(() => {
        background = new FakeBackground();
        vi.spyOn(MessageSender, 'send').mockImplementation(background.handle);
    });

    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    });

    it('shows the theme saved in the settings once they load', async () => {
        background.settings = { ...DEFAULT_SETTINGS, appearance: { theme: ThemeMode.Dark } };

        await createLoadedStore();

        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });

    it('saves the chosen theme and switches the page to it', async () => {
        const store = await createLoadedStore();

        await store.setTheme(ThemeMode.Dark);

        expect(background.received).toContainEqual({
            type: MessageType.UpdateSettings,
            settings: { appearance: { theme: ThemeMode.Dark } },
        });
        expect(store.settings.appearance.theme).toBe(ThemeMode.Dark);
        expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe(ThemeMode.Dark);
    });

    it('goes back to following the browser when the settings are reset', async () => {
        background.settings = { ...DEFAULT_SETTINGS, appearance: { theme: ThemeMode.Dark } };
        const store = await createLoadedStore();

        await store.resetSettings();

        expect(background.received).toContainEqual({ type: MessageType.ResetSettings });
        expect(store.settings.appearance.theme).toBe(ThemeMode.System);
        expect(document.documentElement.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
    });
});
