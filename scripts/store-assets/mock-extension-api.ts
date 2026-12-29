/**
 * @file Stand-in for the extension APIs, injected into the built pages before
 * their bundle runs, so they show demo data instead of the machine's own
 * extensions.
 */

import type { UserSettings } from '../../src/common/types/settings-types';
import type { ExtensionInfo, ExtensionsUpdateStorageType } from '../../src/common/update-storage';

/**
 * One entry of `messages.json`.
 */
export interface Message {
    /**
     * Translated text.
     */
    message: string;
}

/**
 * Parsed `messages.json`.
 */
export type MessageCatalog = Record<string, Message>;

/**
 * Everything the injected shim needs, passed as one serializable argument.
 */
export interface MockExtensionApiConfig {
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

    /**
     * Version reported by the manifest.
     */
    version: string;
}

/**
 * Installs `globalThis.chrome` and `globalThis.browser`.
 *
 * webextension-polyfill passes `globalThis.browser` through when it has a
 * `runtime.id`, so the shim can be promise-based. The function is serialized
 * into the page and must not reference anything outside its own body.
 *
 * @param config Demo data and locale.
 */
export function installMockExtensionApi(config: MockExtensionApiConfig): void {
    const noopEvent = {
        addListener: (): void => {},
        removeListener: (): void => {},
        hasListener: (): boolean => {
            return false;
        },
    };

    const handle = (message: { type: string; extensionIds?: string[] }): unknown => {
        switch (message.type) {
            case 'GetUpdates':
                return structuredClone(config.storage);
            case 'GetExtensionsInfo':
                return Object.fromEntries((message.extensionIds ?? []).map((id) => [id, config.extensionsInfo[id]]));
            case 'GetSettings':
                return structuredClone(config.settings);
            case 'GetLastCheckedTimestamp':
                return config.nowMs;
            default:
                return undefined;
        }
    };

    const api = {
        runtime: {
            id: 'store-assets-demo',
            getURL: (resourcePath: string): string => {
                return resourcePath;
            },
            sendMessage: (message: { type: string }): Promise<unknown> => {
                return Promise.resolve(handle(message));
            },
            onMessage: noopEvent,
            getManifest: (): { version: string } => {
                return { version: config.version };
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
        storage: {
            local: {
                get: (): Promise<Record<string, unknown>> => {
                    return Promise.resolve({});
                },
                set: (): Promise<void> => {
                    return Promise.resolve();
                },
                remove: (): Promise<void> => {
                    return Promise.resolve();
                },
            },
            onChanged: noopEvent,
        },
        tabs: {
            create: (): Promise<void> => {
                return Promise.resolve();
            },
        },
        action: {
            setBadgeText: (): Promise<void> => {
                return Promise.resolve();
            },
        },
    };

    Object.assign(globalThis, { chrome: api, browser: api });
}
