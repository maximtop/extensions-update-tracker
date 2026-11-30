/**
 * @file MobX store for user settings, scoped under the root store.
 */

import { MessageSender } from '../../../common/messaging/message-sender';
import { MessageType } from '../../../common/messaging/message-types';
import { applyTheme } from '../../../common/theme';
import { getErrorMessage } from '../../../common/utils/error';
import { Logger } from '../../../common/utils/logger';

import type { UserSettings } from '../../../common/types/settings-types';

/**
 * Loads the user settings the popup depends on. The popup renders none of them
 * yet; it only needs the chosen theme.
 */
export class SettingsStore {
    /**
     * Creates the store and starts loading the settings.
     */
    constructor() {
        void this.loadSettings();
    }

    /**
     * Loads the settings from the background page and applies the chosen theme.
     * Until they arrive the popup shows the theme restored from the local copy.
     */
    async loadSettings(): Promise<void> {
        try {
            const settings = await MessageSender.send<UserSettings>({ type: MessageType.GetSettings });
            applyTheme(settings.appearance.theme);
        } catch (error) {
            Logger.error(`Failed to load settings: ${getErrorMessage(error)}`);
        }
    }
}
