/**
 * @file Serves the built extension over http.
 *
 * `file://` pages get an opaque origin, which breaks storage and module loading
 * in ways unrelated to what the screenshots show.
 */

import fs from 'fs/promises';
import http from 'http';
import path from 'path';

const CONTENT_TYPES: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
};

/**
 * A running server.
 */
export interface StaticServer {
    /**
     * Base URL without a trailing slash.
     */
    origin: string;

    /**
     * Shuts the server down.
     */
    close: () => Promise<void>;
}

/**
 * Serves `root` on an ephemeral loopback port.
 *
 * @param root Absolute path of the directory to serve.
 *
 * @returns The running server.
 *
 * @throws When the server does not report a port.
 */
export async function startStaticServer(root: string): Promise<StaticServer> {
    const server = http.createServer((request, response) => {
        const requestPath = new URL(request.url ?? '/', 'http://localhost').pathname;
        const filePath = path.join(root, path.normalize(requestPath));

        if (!filePath.startsWith(root)) {
            response.writeHead(403).end();
            return;
        }

        fs.readFile(filePath)
            .then((content) => {
                const contentType = CONTENT_TYPES[path.extname(filePath)] ?? 'application/octet-stream';
                response.writeHead(200, { 'Content-Type': contentType }).end(content);
            })
            .catch(() => {
                response.writeHead(404).end();
            });
    });

    await new Promise<void>((resolve) => {
        server.listen(0, '127.0.0.1', resolve);
    });

    const address = server.address();
    if (address === null || typeof address === 'string') {
        throw new Error('Static server did not report a numeric port');
    }

    return {
        origin: `http://127.0.0.1:${address.port}`,
        close: () => {
            return new Promise<void>((resolve, reject) => {
                server.close((error) => {
                    if (error) {
                        reject(error);
                        return;
                    }
                    resolve();
                });
            });
        },
    };
}
