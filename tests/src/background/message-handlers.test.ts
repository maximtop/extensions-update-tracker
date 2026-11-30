import {
    describe,
    expect,
    it,
    vi,
    beforeEach,
} from 'vitest';

import { BadgeService } from '../../../src/background/badge-service';
import { ExtensionsUpdateStorage } from '../../../src/background/extensions-update-storage';
import { RpcHandlers } from '../../../src/background/message-handlers';
import { SettingsStorage } from '../../../src/background/settings-storage';
import { MessageDispatcherService } from '../../../src/common/messaging/message-handler';
import { MessageType } from '../../../src/common/messaging/message-types';
import { DEFAULT_SETTINGS, ThemeMode } from '../../../src/common/types/settings-types';

import type { ManagementAdapter } from '../../../src/background/management-adapter';
import type { StorageAdapter } from '../../../src/background/storage-adapter';
import type { MessageHandler } from '../../../src/common/messaging/message-handler';
import type { UserSettings } from '../../../src/common/types/settings-types';

// Test-only shape exposing the private `handlers` map so tests can invoke
// registered handlers directly, bypassing the runtime message listener.
interface MessageDispatcherWithHandlers {
    handlers: Map<MessageType, MessageHandler>;
}

// Shape returned by the GetUpdates handler
type GetUpdatesResult = Record<string, {
    currentVersion: string;
    updateHistory: {
        version: string;
        detectedTimestampMs: number;
        isRead?: boolean;
    }[];
}>;

// browser.storage.local.get, replaceable per test to control when a read finishes
const { storageLocalGet } = vi.hoisted(() => ({
    storageLocalGet: vi.fn(async (): Promise<Record<string, unknown>> => ({})),
}));

// Mock webextension-polyfill before any imports
vi.mock('webextension-polyfill', () => ({
    default: {
        storage: {
            local: {
                get: storageLocalGet,
                set: vi.fn(async (): Promise<void> => {}),
            },
        },
        action: {
            setBadgeText: vi.fn(),
            setBadgeBackgroundColor: vi.fn(),
            setBadgeTextColor: vi.fn(),
        },
        runtime: {
            onMessage: {
                addListener: vi.fn(),
            },
        },
    },
}));

class InMemoryStorageAdapter implements StorageAdapter {
    private data: Record<string, unknown> = {};

    async get(key: string): Promise<unknown> {
        return this.data[key] || null;
    }

    async set(key: string, value: unknown): Promise<void> {
        this.data[key] = value;
    }
}

describe('RpcHandlers', () => {
    let messageDispatcher: MessageDispatcherService;
    let extensionsUpdateStorage: ExtensionsUpdateStorage;
    let badgeService: BadgeService;
    let rpcHandlers: RpcHandlers;
    let storageAdapter: InMemoryStorageAdapter;
    let managementAdapter: ManagementAdapter;
    let settingsStorage: SettingsStorage;

    beforeEach(() => {
        vi.clearAllMocks();

        storageAdapter = new InMemoryStorageAdapter();
        extensionsUpdateStorage = new ExtensionsUpdateStorage(storageAdapter);
        messageDispatcher = new MessageDispatcherService();
        badgeService = new BadgeService(extensionsUpdateStorage, messageDispatcher);

        managementAdapter = {
            get: vi.fn(),
            getAll: vi.fn(),
        } as unknown as ManagementAdapter;

        settingsStorage = {
            get: vi.fn().mockResolvedValue({}),
            update: vi.fn(),
            reset: vi.fn(),
            setExtensionMuted: vi.fn(),
        } as unknown as SettingsStorage;

        rpcHandlers = new RpcHandlers(
            messageDispatcher,
            extensionsUpdateStorage,
            badgeService,
            managementAdapter,
            settingsStorage,
        );
    });

    describe('GetUpdates handler race condition', () => {
        it('should wait for initialization before returning updates', async () => {
            // Initialize storage with test data
            await storageAdapter.set(ExtensionsUpdateStorage.EXTENSIONS_UPDATE_STORAGE_KEY, {
                'test-extension-id': {
                    currentVersion: '1.0.1',
                    updateHistory: [
                        {
                            version: '1.0.0',
                            detectedTimestampMs: Date.now() - 1000,
                            isRead: true,
                        },
                        {
                            version: '1.0.1',
                            detectedTimestampMs: Date.now(),
                            isRead: false,
                        },
                    ],
                },
            });

            // Initialize handlers (this registers message listeners)
            rpcHandlers.init();

            // Get the handler directly
            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.GetUpdates)!;

            // Trigger the handler (simulating message from popup)
            const result = await handler({ type: MessageType.GetUpdates }) as GetUpdatesResult;

            // Verify that we get the correct data, not empty object
            expect(result).toHaveProperty('test-extension-id');
            expect(result['test-extension-id']).toHaveProperty('currentVersion', '1.0.1');
            expect(result['test-extension-id']!.updateHistory).toHaveLength(2);
        });

        it('should handle multiple concurrent GetUpdates requests during initialization', async () => {
            // Initialize storage with test data
            await storageAdapter.set(ExtensionsUpdateStorage.EXTENSIONS_UPDATE_STORAGE_KEY, {
                'ext-1': {
                    currentVersion: '1.0.0',
                    updateHistory: [
                        {
                            version: '1.0.0',
                            detectedTimestampMs: Date.now(),
                        },
                    ],
                },
            });

            // Initialize handlers
            rpcHandlers.init();

            // Get the handler directly
            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.GetUpdates)!;

            // Trigger multiple concurrent requests before init completes
            const request1 = handler({ type: MessageType.GetUpdates });
            const request2 = handler({ type: MessageType.GetUpdates });
            const request3 = handler({ type: MessageType.GetUpdates });

            // Wait for all requests
            const [result1, result2, result3] = await Promise.all([request1, request2, request3]);

            // All should return the same correct data
            expect(result1).toHaveProperty('ext-1');
            expect(result2).toHaveProperty('ext-1');
            expect(result3).toHaveProperty('ext-1');
        });
    });

    describe('MarkAllAsRead handler', () => {
        it('should wait for initialization before marking updates as read', async () => {
            // Initialize storage with test data
            await storageAdapter.set(ExtensionsUpdateStorage.EXTENSIONS_UPDATE_STORAGE_KEY, {
                'test-extension-id': {
                    currentVersion: '1.0.1',
                    updateHistory: [
                        {
                            version: '1.0.1',
                            detectedTimestampMs: Date.now(),
                            isRead: false,
                        },
                    ],
                },
            });

            // Initialize handlers
            rpcHandlers.init();

            const refreshSpy = vi.spyOn(badgeService, 'refresh');

            // Get the handler directly
            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.MarkAllAsRead)!;

            // Trigger the handler (this should wait for init internally)
            await handler({ type: MessageType.MarkAllAsRead });

            // Verify that updates were marked as read
            const storage = extensionsUpdateStorage.getStorage();
            expect(storage).not.toBeNull();
            if (storage) {
                expect(storage['test-extension-id']!.updateHistory[0]!.isRead).toBe(true);
            }
            expect(refreshSpy).toHaveBeenCalled();
        });
    });

    describe('MarkUpdateAsRead handler', () => {
        it('should wait for initialization before marking specific update as read', async () => {
            // Initialize storage with test data
            await storageAdapter.set(ExtensionsUpdateStorage.EXTENSIONS_UPDATE_STORAGE_KEY, {
                'test-extension-id': {
                    currentVersion: '1.0.1',
                    updateHistory: [
                        {
                            version: '1.0.0',
                            detectedTimestampMs: Date.now() - 1000,
                            isRead: true,
                        },
                        {
                            version: '1.0.1',
                            detectedTimestampMs: Date.now(),
                            isRead: false,
                        },
                    ],
                },
            });

            // Initialize handlers
            rpcHandlers.init();

            const refreshSpy = vi.spyOn(badgeService, 'refresh');

            // Get the handler directly
            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.MarkUpdateAsRead)!;

            // Trigger the handler (this should wait for init internally)
            await handler({
                type: MessageType.MarkUpdateAsRead,
                extensionId: 'test-extension-id',
                version: '1.0.1',
            });

            // Verify that the specific update was marked as read
            const storage = extensionsUpdateStorage.getStorage();
            expect(storage).not.toBeNull();
            if (storage) {
                const unreadUpdate = storage['test-extension-id']!.updateHistory.find((u) => u.version === '1.0.1');
                expect(unreadUpdate?.isRead).toBe(true);
            }
            expect(refreshSpy).toHaveBeenCalled();
        });
    });

    describe('MarkUpdatesAsUnread handler', () => {
        it('should restore the referenced updates to unread and refresh the badge', async () => {
            await storageAdapter.set(ExtensionsUpdateStorage.EXTENSIONS_UPDATE_STORAGE_KEY, {
                'test-extension-id': {
                    currentVersion: '1.0.1',
                    updateHistory: [
                        {
                            version: '1.0.1',
                            detectedTimestampMs: Date.now(),
                            isRead: true,
                        },
                    ],
                },
            });

            rpcHandlers.init();

            const refreshSpy = vi.spyOn(badgeService, 'refresh');

            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.MarkUpdatesAsUnread)!;

            await handler({
                type: MessageType.MarkUpdatesAsUnread,
                items: [{ extensionId: 'test-extension-id', version: '1.0.1' }],
            });

            const storage = extensionsUpdateStorage.getStorage();
            expect(storage).not.toBeNull();
            if (storage) {
                expect(storage['test-extension-id']!.updateHistory[0]!.isRead).toBe(false);
            }
            expect(refreshSpy).toHaveBeenCalled();
        });
    });

    describe('GetSettings handler', () => {
        it('should answer with the stored settings when the message arrives before they are read', async () => {
            const storedSettings: UserSettings = {
                ...DEFAULT_SETTINGS,
                appearance: { theme: ThemeMode.Dark },
            };
            let finishStorageRead = (_stored: Record<string, unknown>): void => {};
            storageLocalGet.mockReturnValueOnce(new Promise((resolve) => {
                finishStorageRead = resolve;
            }));

            // A message that wakes the service worker is handled right after the
            // storage is created, while its first read is still in flight
            const handlersOnColdStart = new RpcHandlers(
                messageDispatcher,
                extensionsUpdateStorage,
                badgeService,
                managementAdapter,
                new SettingsStorage(),
            );
            handlersOnColdStart.init();
            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.GetSettings)!;

            const response = handler({ type: MessageType.GetSettings });
            finishStorageRead({ 'user-settings': storedSettings });

            expect(await response).toEqual(storedSettings);
        });
    });

    describe('GetExtensionsInfo handler', () => {
        it('should return mapped info for every requested extension', async () => {
            rpcHandlers.init();

            vi.mocked(managementAdapter.get).mockImplementation(async (id: string) => ({
                id,
                name: `Name-${id}`,
                version: '1.0.0',
                enabled: true,
            }) as Awaited<ReturnType<typeof managementAdapter.get>>);

            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.GetExtensionsInfo)!;

            const result = await handler({
                type: MessageType.GetExtensionsInfo,
                extensionIds: ['ext-a', 'ext-b'],
            }) as Record<string, { id: string; name: string }>;

            expect(result['ext-a']).toEqual(expect.objectContaining({ id: 'ext-a', name: 'Name-ext-a' }));
            expect(result['ext-b']).toEqual(expect.objectContaining({ id: 'ext-b', name: 'Name-ext-b' }));
        });

        it('should omit extensions whose lookup fails, without failing the whole request', async () => {
            rpcHandlers.init();

            vi.mocked(managementAdapter.get).mockImplementation(async (id: string) => {
                if (id === 'broken-ext') {
                    throw new Error('Extension not found');
                }
                return {
                    id,
                    name: `Name-${id}`,
                    version: '1.0.0',
                    enabled: true,
                } as Awaited<ReturnType<typeof managementAdapter.get>>;
            });

            const handler = (messageDispatcher as unknown as MessageDispatcherWithHandlers)
                .handlers.get(MessageType.GetExtensionsInfo)!;

            const result = await handler({
                type: MessageType.GetExtensionsInfo,
                extensionIds: ['ok-ext', 'broken-ext'],
            }) as Record<string, { id: string }>;

            expect(result['ok-ext']).toEqual(expect.objectContaining({ id: 'ok-ext' }));
            expect(result['broken-ext']).toBeUndefined();
        });
    });
});
