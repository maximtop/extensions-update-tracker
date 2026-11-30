import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from 'vitest';

import { SettingsStorage } from '../../../src/background/settings-storage';
import { DEFAULT_SETTINGS, ThemeMode } from '../../../src/common/types/settings-types';

import type { UserSettings } from '../../../src/common/types/settings-types';
import type { Mock } from 'vitest';

interface MockedBrowser {
    storage: {
        local: {
            get: Mock;
            set: Mock;
        };
        onChanged: { addListener: Mock };
    };
}

// Create storage outside the mock for test access
const mockStorage: Record<string, unknown> = {};

// Mock webextension-polyfill
vi.mock('webextension-polyfill', () => {
    return {
        default: {
            storage: {
                local: {
                    get: vi.fn((key: string) => Promise.resolve({ [key]: mockStorage[key] })),
                    set: vi.fn((data: Record<string, unknown>) => {
                        Object.assign(mockStorage, data);
                        return Promise.resolve();
                    }),
                },
                onChanged: {
                    addListener: vi.fn(),
                },
            },
        },
    };
});

describe('SettingsStorage', () => {
    let settingsStorage: SettingsStorage;
    let browser: MockedBrowser;

    beforeEach(async () => {
        // Clear mock storage
        Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
        vi.clearAllMocks();

        // Import browser after mocking
        const browserModule = await import('webextension-polyfill');
        browser = browserModule.default as unknown as MockedBrowser;

        settingsStorage = new SettingsStorage();
        // Wait for async init to complete
        await new Promise<void>((resolve) => {
            setTimeout(() => resolve(), 10);
        });
    });

    describe('load', () => {
        it('should load default settings when storage is empty', async () => {
            const settings = await settingsStorage.load();

            expect(settings).toEqual(DEFAULT_SETTINGS);
        });

        it('should load stored settings from storage', async () => {
            const storedSettings = {
                notifications: {
                    enabled: false,
                    autoCloseTimeout: 20,
                    soundEnabled: true,
                },
                extensionPreferences: {
                    mutedExtensions: { 'ext-1': true },
                },
                security: {
                    autoDisableOnUpdate: true,
                },
                appearance: {
                    theme: ThemeMode.Dark,
                },
            };

            browser.storage.local.get.mockResolvedValueOnce({
                'user-settings': storedSettings,
            });

            const settings = await settingsStorage.load();

            expect(settings).toEqual(storedSettings);
        });

        it('should keep settings saved before the theme setting existed', async () => {
            const settingsFromOlderVersion = {
                notifications: {
                    enabled: false,
                    autoCloseTimeout: 20,
                    soundEnabled: false,
                },
                extensionPreferences: {
                    mutedExtensions: { 'ext-1': true },
                },
                security: {
                    autoDisableOnUpdate: true,
                },
            };

            browser.storage.local.get.mockResolvedValueOnce({
                'user-settings': settingsFromOlderVersion,
            });

            const settings = await settingsStorage.load();

            expect(settings).toEqual({
                ...settingsFromOlderVersion,
                appearance: { theme: ThemeMode.System },
            });
        });

        it('should merge incomplete settings with defaults', async () => {
            const partialSettings = {
                notifications: {
                    enabled: false,
                },
            };

            browser.storage.local.get.mockResolvedValueOnce({
                'user-settings': partialSettings,
            });

            const settings = await settingsStorage.load();

            // StorageService should merge partial settings with defaults
            expect(settings).toEqual({
                ...DEFAULT_SETTINGS,
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false, // User's value preserved
                },
            });
        });
    });

    describe('save', () => {
        it('should save settings to storage', async () => {
            const newSettings = {
                ...DEFAULT_SETTINGS,
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            };

            await settingsStorage.save(newSettings);

            expect(browser.storage.local.set).toHaveBeenCalledWith({
                'user-settings': newSettings,
            });
        });
    });

    describe('update', () => {
        it('should update partial settings', async () => {
            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            const settings = settingsStorage.get();
            expect(settings.notifications.enabled).toBe(false);
            expect(settings.security).toEqual(DEFAULT_SETTINGS.security);
        });

        it('should change the theme without touching other settings', async () => {
            await settingsStorage.setExtensionMuted('ext-1', true);

            await settingsStorage.update({ appearance: { theme: ThemeMode.Dark } });

            expect(settingsStorage.get()).toEqual({
                ...DEFAULT_SETTINGS,
                extensionPreferences: { mutedExtensions: { 'ext-1': true } },
                appearance: { theme: ThemeMode.Dark },
            });
        });
    });

    describe('areNotificationsEnabled', () => {
        it('should return true by default', async () => {
            await settingsStorage.load();
            expect(settingsStorage.areNotificationsEnabled()).toBe(true);
        });

        it('should return false when notifications are disabled', async () => {
            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            expect(settingsStorage.areNotificationsEnabled()).toBe(false);
        });
    });

    describe('areNotificationsEnabledForExtension', () => {
        it('should return true for unmuted extensions', async () => {
            await settingsStorage.load();
            expect(settingsStorage.areNotificationsEnabledForExtension('ext-1')).toBe(true);
        });

        it('should return false when notifications are globally disabled', async () => {
            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            expect(settingsStorage.areNotificationsEnabledForExtension('ext-1')).toBe(false);
        });

        it('should return false for muted extensions', async () => {
            await settingsStorage.setExtensionMuted('ext-1', true);

            expect(settingsStorage.areNotificationsEnabledForExtension('ext-1')).toBe(false);
        });
    });

    describe('setExtensionMuted', () => {
        it('should mute extension notifications', async () => {
            await settingsStorage.setExtensionMuted('ext-1', true);

            const settings = settingsStorage.get();
            expect(settings.extensionPreferences.mutedExtensions['ext-1']).toBe(true);
        });

        it('should unmute extension notifications', async () => {
            await settingsStorage.setExtensionMuted('ext-1', true);
            await settingsStorage.setExtensionMuted('ext-1', false);

            const settings = settingsStorage.get();
            expect(settings.extensionPreferences.mutedExtensions['ext-1']).toBeUndefined();
        });
    });

    describe('reset', () => {
        it('should reset settings to defaults', async () => {
            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            await settingsStorage.reset();

            expect(settingsStorage.get()).toEqual(DEFAULT_SETTINGS);
        });
    });

    describe('change listeners', () => {
        it('should call listeners when settings change', async () => {
            const listener = vi.fn();
            settingsStorage.addChangeListener(listener);

            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            expect(listener).toHaveBeenCalled();
        });

        it('should not call removed listeners', async () => {
            const listener = vi.fn();
            settingsStorage.addChangeListener(listener);
            settingsStorage.removeChangeListener(listener);

            await settingsStorage.update({
                notifications: {
                    ...DEFAULT_SETTINGS.notifications,
                    enabled: false,
                },
            });

            expect(listener).not.toHaveBeenCalled();
        });
    });

    // A message that wakes the service worker is handled right after the storage
    // is created, while its first read is still in flight.
    describe('writes that arrive before the stored settings are read', () => {
        const storedSettings: UserSettings = {
            notifications: {
                enabled: false,
                autoCloseTimeout: 20,
                soundEnabled: false,
            },
            extensionPreferences: {
                mutedExtensions: { 'ext-1': true },
            },
            security: {
                autoDisableOnUpdate: true,
            },
            appearance: {
                theme: ThemeMode.System,
            },
        };

        /**
         * Creates a storage whose first read stays pending until `finishRead` is called.
         */
        const createStorageOnColdStart = () => {
            let finishRead = (): void => {};
            browser.storage.local.get.mockReturnValueOnce(new Promise((resolve) => {
                finishRead = () => resolve({ 'user-settings': storedSettings });
            }));
            return { coldStorage: new SettingsStorage(), finishRead: () => finishRead() };
        };

        it('should change only the updated setting', async () => {
            const { coldStorage, finishRead } = createStorageOnColdStart();

            const update = coldStorage.update({ appearance: { theme: ThemeMode.Dark } });
            finishRead();
            await update;

            const expected = { ...storedSettings, appearance: { theme: ThemeMode.Dark } };
            expect(browser.storage.local.set).toHaveBeenLastCalledWith({ 'user-settings': expected });
            expect(coldStorage.get()).toEqual(expected);
        });

        it('should keep the other muted extensions when one more is muted', async () => {
            const { coldStorage, finishRead } = createStorageOnColdStart();

            const mute = coldStorage.setExtensionMuted('ext-2', true);
            finishRead();
            await mute;

            const expected = {
                ...storedSettings,
                extensionPreferences: { mutedExtensions: { 'ext-1': true, 'ext-2': true } },
            };
            expect(browser.storage.local.set).toHaveBeenLastCalledWith({ 'user-settings': expected });
            expect(coldStorage.get()).toEqual(expected);
        });

        it('should stay reset once the stored settings arrive', async () => {
            const { coldStorage, finishRead } = createStorageOnColdStart();

            const reset = coldStorage.reset();
            finishRead();
            await reset;

            expect(browser.storage.local.set).toHaveBeenLastCalledWith({ 'user-settings': DEFAULT_SETTINGS });
            expect(coldStorage.get()).toEqual(DEFAULT_SETTINGS);
        });
    });
});
