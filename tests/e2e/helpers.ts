import path from 'path';

const currentDir = import.meta.dirname;

/**
 * Get path to the sample extension for testing
 */
export function getSampleExtensionPath(): string {
    return path.join(currentDir, '../../tests/sample-extension');
}
