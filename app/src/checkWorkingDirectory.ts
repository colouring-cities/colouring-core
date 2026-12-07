/**
 * Fail at startup with a clear message when the production server is not
 * started from the app directory.
 *
 * The server reads these paths relative to the working directory:
 * - build/client/.vite/manifest.json (src/frontendRoute.tsx)
 * - build/client/assets and public (src/server.tsx)
 * - map_styles (src/tiles/renderers/renderDataSourceTile.ts)
 *
 * Imported by src/index.ts before the server, because src/frontendRoute.tsx
 * reads the manifest as soon as it is loaded.
 */
import fs from 'fs';

const requiredPaths = [
    'build/client/.vite/manifest.json',
    'build/client/assets',
    'public',
    'map_styles'
];

if (import.meta.env.PROD) {
    const missing = requiredPaths.filter(required => !fs.existsSync(required));
    if (missing.length > 0) {
        throw new Error(
            `working directory ${process.cwd()} has no ${missing.join(', ')}: ` +
            'start the server from the app directory (for pm2 set cwd, see ecosystem.config.template.js), ' +
            'after running npm run build there'
        );
    }
}
