/**
 * @file Stand-in for the extension APIs, injected into the built pages before
 * their bundle runs, so they show demo data instead of the machine's own
 * extensions.
 */

import type { MessageCatalog } from './message';
import type { Message as RpcMessage, MessageType } from '../../src/common/messaging/message-types';
import type { UserSettings } from '../../src/common/types/settings-types';
import type { ExtensionInfo, ExtensionsUpdateStorageType } from '../../src/common/update-storage';

/**
 * Everything the injected shim needs, passed as one serializable argument.
 */
export interface MockExtensionApiConfig {
    /**
     * The `MessageType` enum, which the serialized shim cannot import.
     */
    messageTypes: typeof MessageType;

    /**
     * Catalog of the captured locale.
     */
    messages: MessageCatalog;

    /**
     * Update history.
     */
    storage: ExtensionsUpdateStorageType;

    /**
     * Installed extensions.
     */
    extensionsInfo: Record<string, ExtensionInfo>;

    /**
     * User settings.
     */
    settings: UserSettings;

    /**
     * Timestamp reported as the last check.
     */
    nowMs: number;

    /**
     * UI language as a BCP 47 tag.
     */
    lang: string;
}

/**
 * Installs `globalThis.chrome` and `globalThis.browser` with the calls the
 * captured pages make.
 *
 * webextension-polyfill passes `globalThis.browser` through when it has a
 * `runtime.id`, so the shim can be promise-based. The function is serialized
 * into the page and must not reference anything outside its own body.
 *
 * @param config Demo data and locale.
 */
export function installMockExtensionApi(config: MockExtensionApiConfig): void {
    const { messageTypes } = config;

    const handle = (message: RpcMessage): unknown => {
        switch (message.type) {
            case messageTypes.GetUpdates:
                return config.storage;
            case messageTypes.GetExtensionsInfo:
                return Object.fromEntries(message.extensionIds.map((id) => [id, config.extensionsInfo[id]]));
            case messageTypes.GetSettings:
                return config.settings;
            case messageTypes.GetLastCheckedTimestamp:
                return config.nowMs;
            case messageTypes.UpdatesPageOpened:
            case messageTypes.SetLastCheckedTimestamp:
                return undefined;
            default:
                throw new Error(`The demo data has no answer to "${message.type}"`);
        }
    };

    const api = {
        runtime: {
            id: 'store-assets-demo',
            sendMessage: (message: RpcMessage): Promise<unknown> => {
                return new Promise((resolve) => {
                    // Real messages are copied on the way, so a page cannot change the demo data.
                    resolve(structuredClone(handle(message)));
                });
            },
        },
        i18n: {
            getMessage: (key: string): string => {
                return config.messages[key]?.message ?? '';
            },
            getUILanguage: (): string => {
                return config.lang;
            },
        },
    };

    Object.assign(globalThis, { chrome: api, browser: api });
}
