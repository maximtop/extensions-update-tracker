/**
 * @file Reads texts from the extension's locale catalogs.
 */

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
 * Returns a message with its `%placeholder%` markers filled in.
 *
 * @param messages Locale catalog.
 * @param key Message key.
 * @param values Placeholder values.
 *
 * @returns The message.
 *
 * @throws When the catalog has no such key.
 */
export const message = (messages: MessageCatalog, key: string, values: Record<string, string> = {}): string => {
    const entry = messages[key];
    if (!entry) {
        throw new Error(`Message "${key}" is missing`);
    }
    return entry.message.replace(/%(\w+)%/g, (marker, name: string) => values[name] ?? marker);
};
