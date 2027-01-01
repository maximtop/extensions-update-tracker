/**
 * @file Invented extensions and update history shown in the store screenshots.
 *
 * The names must not match real store extensions: the listing requirements
 * forbid using other products' branding. The data is deliberately uneven (name
 * lengths, version schemes, clustered timestamps) so it does not read as staged.
 */

import type { ExtensionInfo, ExtensionsUpdateStorageType } from '../../src/common/update-storage';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * The instant the screenshots are taken at, so that "2 hours ago" labels do not
 * change between runs.
 */
export const FROZEN_NOW_MS = new Date('2026-03-12T14:20:00').getTime();

/**
 * One entry in a demo extension's update history.
 */
interface DemoVersion {
    /**
     * Version string.
     */
    version: string;

    /**
     * How long before the frozen "now" the version was detected.
     */
    agoMs: number;

    /**
     * Whether the update counts as read.
     */
    isRead: boolean;
}

/**
 * A demo extension: identity plus the versions it has shipped.
 */
export interface DemoExtension {
    /**
     * Extension ID.
     */
    id: string;

    /**
     * Invented product name.
     */
    name: string;

    /**
     * Inner SVG markup of a 48x48 icon.
     */
    icon: string;

    /**
     * Update history, oldest first.
     */
    versions: DemoVersion[];
}

/**
 * Version numbers before and after an update.
 */
interface VersionChange {
    /**
     * Version that was replaced.
     */
    previous: string;

    /**
     * Version that was installed.
     */
    current: string;
}

/**
 * Builds an SVG data URI for a demo extension icon.
 *
 * @param body Inner SVG markup.
 *
 * @returns The data URI.
 */
export const iconDataUrl = (body: string): string => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">'
        + `${body}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/**
 * Creates a history entry.
 *
 * @param version Version string.
 * @param agoMs Age of the update.
 * @param isRead Whether the update counts as read.
 *
 * @returns The entry.
 */
const release = (version: string, agoMs: number, isRead = true): DemoVersion => {
    return { version, agoMs, isRead };
};

/**
 * Brand part of the featured extension's name: finds its card in the search and
 * fits the small promo tile.
 */
export const FEATURED_SHORT_NAME = 'Tarnkey';

/**
 * The extension that the version history, the notification and both promo tiles
 * show.
 */
export const FEATURED_EXTENSION: DemoExtension = {
    id: 'ekmpbdlgohcjdmnfhalkbpdjfienchmb',
    name: `${FEATURED_SHORT_NAME} Password Manager`,
    icon: '<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0" stop-color="#37B24D"/><stop offset="1" stop-color="#1B6B2E"/>'
        + '</linearGradient></defs>'
        + '<path d="M24 2 44 9v15c0 12-8.5 19.5-20 24C12.5 43.5 4 36 4 24V9z" fill="url(#v)"/>'
        + '<rect x="17" y="22" width="14" height="11.5" rx="3" fill="#fff"/>'
        + '<path d="M20 22v-3.2a4 4 0 0 1 8 0V22" stroke="#fff" stroke-width="2.6" fill="none"/>',
    versions: [
        release('3.9.1', 201 * DAY_MS),
        release('3.9.5', 168 * DAY_MS),
        release('3.9.7', 133 * DAY_MS),
        release('4.0.0', 96 * DAY_MS),
        release('4.0.1', 62 * DAY_MS),
        release('4.0.2', 41 * DAY_MS),
        release('4.0.3', 23 * DAY_MS),
        release('4.0.4', 9 * DAY_MS),
        release('4.1.0', 26 * MINUTE_MS, false),
    ],
};

export const DEMO_EXTENSIONS: DemoExtension[] = [
    {
        id: 'bkfmnhcpdlmkfibdmnhcpalkjfibdmna',
        name: 'Cropwell',
        icon: '<circle cx="24" cy="24" r="24" fill="#F1F3F5"/>'
            + '<path d="M24 9c6 7.5 9.5 11.5 9.5 16A9.5 9.5 0 0 1 14.5 25c0-4.5 3.5-8.5 9.5-16z" fill="#E8590C"/>'
            + '<circle cx="24" cy="26.5" r="3.6" fill="#FFD8A8"/>',
        versions: [
            release('2.3.8', 174 * DAY_MS),
            release('2.4.0', 38 * DAY_MS),
            release('2.4.1', 4 * DAY_MS),
        ],
    },
    {
        id: 'chchmldnjimlpcbnfhpalbomfegjimda',
        name: 'Kestrel Tab Suite',
        icon: '<defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0" stop-color="#5C7CFA"/><stop offset="1" stop-color="#2B3EAD"/>'
            + '</linearGradient></defs>'
            + '<rect width="48" height="48" rx="12" fill="url(#k)"/>'
            + '<path d="M9 17h13v22H9z" fill="#fff" opacity=".5"/>'
            + '<path d="M24 11h15v28H24z" fill="#fff"/>',
        versions: [
            release('1.58.0.1', 96 * DAY_MS),
            release('1.58.0.2', 41 * DAY_MS),
            release('1.59.0.0', 2 * HOUR_MS, false),
        ],
    },
    {
        id: 'djfkgabcnfhkelmdibhpankfgcbldmoe',
        name: 'JSONFox',
        icon: '<rect width="48" height="48" rx="10" fill="#1F2933"/>'
            + '<path d="M20 13c-4.5 0-3.5 8.5-6.5 11 3 2.5 2 11 6.5 11" stroke="#F59F00" stroke-width="3.2"'
            + ' fill="none" stroke-linecap="round"/>'
            + '<path d="M28 13c4.5 0 3.5 8.5 6.5 11-3 2.5-2 11-6.5 11" stroke="#F59F00" stroke-width="3.2"'
            + ' fill="none" stroke-linecap="round"/>',
        versions: [
            release('1.9.2', 63 * DAY_MS),
            release('1.9.3', 5 * HOUR_MS, false),
        ],
    },
    FEATURED_EXTENSION,
    {
        id: 'fhalkbncjdmpegkbdlmnahcpfjeibdlk',
        name: 'Quillmark Reader',
        icon: '<rect width="48" height="48" fill="#F8F1E5"/>'
            + '<path d="M11 12h12.5v25H11z" fill="#7048E8" opacity=".22"/>'
            + '<path d="M24.5 12H37v25H24.5z" fill="#7048E8"/>'
            + '<path d="M24 10v29" stroke="#5F3DC4" stroke-width="2"/>',
        versions: [
            release('3.1', 88 * DAY_MS),
            release('3.2', 9 * DAY_MS, false),
        ],
    },
    {
        id: 'gjmpdlkbnfhecaidmlbpnkjfhgcbadle',
        name: 'Fernstash Bookmarks',
        icon: '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0" stop-color="#22B8CF"/><stop offset="1" stop-color="#0B7285"/>'
            + '</linearGradient></defs>'
            + '<circle cx="24" cy="24" r="23" fill="url(#s)"/>'
            + '<path d="M17 14v20M31 14v20M14 17h20M14 31h20" stroke="#fff" stroke-width="2.4"'
            + ' stroke-linecap="round" opacity=".75"/>'
            + '<rect x="19" y="19" width="10" height="10" fill="#fff"/>',
        versions: [
            release('2025.11.4', 128 * DAY_MS),
            release('2026.1.19', 52 * DAY_MS),
            release('2026.2.11', 29 * DAY_MS),
        ],
    },
    {
        id: 'hakcbdfmnelpgjidmbknhaclpfjegbmd',
        name: 'Duskpane',
        icon: '<circle cx="24" cy="24" r="24" fill="#10131A"/>'
            + '<path d="M28.5 10a15 15 0 1 0 9.5 22A16 16 0 0 1 28.5 10z" fill="#FFD43B"/>',
        versions: [
            release('4.2.0', 17 * DAY_MS),
        ],
    },
    {
        id: 'idmbcplhnkfagjedlmbpnahckfjgbdle',
        name: 'Magpie Coupon Finder',
        icon: '<rect width="48" height="48" rx="14" fill="#C2255C"/>'
            + '<path d="M25 9 39 23 26 36 12 22V9z" fill="#fff" opacity=".92"/>'
            + '<circle cx="19" cy="16" r="3.2" fill="#C2255C"/>',
        versions: [
            release('6.4.0', 24 * DAY_MS),
            release('6.5.0', 3 * DAY_MS),
            release('6.5.1', 3 * DAY_MS - 3 * HOUR_MS),
        ],
    },
    {
        id: 'jbdmlkfhcanpgeidmblkhnacpfjedbla',
        name: 'Daybarrel Calendar',
        icon: '<rect width="48" height="48" rx="9" fill="#fff" stroke="#DEE2E6" stroke-width="2"/>'
            + '<rect x="9" y="14" width="30" height="25" rx="4" fill="#1971C2"/>'
            + '<path d="M9 21h30" stroke="#fff" stroke-width="2.4"/>'
            + '<path d="M16 10v7M32 10v7" stroke="#1971C2" stroke-width="3.4" stroke-linecap="round"/>',
        versions: [
            release('0.9.87', 145 * DAY_MS),
            release('0.9.90', 41 * DAY_MS),
        ],
    },
    {
        id: 'kcfmbdlnhapejgidbmlknchafpjedblm',
        name: 'Larkstow Session Saver',
        icon: '<defs><linearGradient id="z" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0" stop-color="#9C36B5"/><stop offset="1" stop-color="#5F3DC4"/>'
            + '</linearGradient></defs>'
            + '<rect width="48" height="48" rx="11" fill="url(#z)"/>'
            + '<path d="M17 10h14v28l-7-6.5-7 6.5z" fill="#fff"/>',
        versions: [
            release('5.0.2', 78 * DAY_MS),
            release('5.1.0', 9 * DAY_MS),
        ],
    },
];

/**
 * Unread updates across all demo extensions, as counted by the toolbar badge.
 */
export const UNREAD_COUNT = DEMO_EXTENSIONS
    .flatMap((extension) => extension.versions)
    .filter((entry) => !entry.isRead)
    .length;

/**
 * Returns the newest update of an extension.
 *
 * @param extension Demo extension.
 *
 * @returns Version numbers before and after the update.
 *
 * @throws When the extension was never updated.
 */
export const latestUpdate = (extension: DemoExtension): VersionChange => {
    const [previous, current] = extension.versions.slice(-2);
    if (!previous || !current) {
        throw new Error(`${extension.name} has no update`);
    }
    return { previous: previous.version, current: current.version };
};

/**
 * Returns the version an extension currently has.
 *
 * @param extension Demo extension.
 *
 * @returns Version string.
 *
 * @throws When the extension has no versions.
 */
const currentVersion = (extension: DemoExtension): string => {
    const latest = extension.versions.at(-1);
    if (!latest) {
        throw new Error(`${extension.name} has no versions`);
    }
    return latest.version;
};

/**
 * Returns the icon list of an extension.
 *
 * @param extension Demo extension.
 *
 * @returns Icons in the format of the management API.
 */
const extensionIcons = (extension: DemoExtension): NonNullable<ExtensionInfo['icons']> => {
    return [{ size: 48, url: iconDataUrl(extension.icon) }];
};

/**
 * Builds the update history the mocked `GetUpdates` message answers with.
 *
 * @returns Storage payload keyed by extension ID.
 */
export const buildDemoStorage = (): ExtensionsUpdateStorageType => {
    const storage: ExtensionsUpdateStorageType = {};

    for (const extension of DEMO_EXTENSIONS) {
        storage[extension.id] = {
            currentVersion: currentVersion(extension),
            updateHistory: extension.versions.map((entry, index) => {
                const previous = extension.versions[index - 1];
                return {
                    version: entry.version,
                    detectedTimestampMs: FROZEN_NOW_MS - entry.agoMs,
                    isRead: entry.isRead,
                    ...(previous && { previousVersion: previous.version }),
                    infoSnapshot: { name: extension.name, icons: extensionIcons(extension) },
                };
            }),
        };
    }

    return storage;
};

/**
 * Builds the payload the mocked `GetExtensionsInfo` message answers with.
 *
 * `installType` is `normal`, as for store installs, so cards carry no "local"
 * badge. `homepageUrl` makes the store-link button render.
 *
 * @returns Extension details keyed by extension ID.
 */
export const buildDemoExtensionsInfo = (): Record<string, ExtensionInfo> => {
    const info: Record<string, ExtensionInfo> = {};

    for (const extension of DEMO_EXTENSIONS) {
        info[extension.id] = {
            id: extension.id,
            name: extension.name,
            version: currentVersion(extension),
            enabled: true,
            icons: extensionIcons(extension),
            installType: 'normal',
            homepageUrl: 'https://example.com',
        };
    }

    return info;
};
