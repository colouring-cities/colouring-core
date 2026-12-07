import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command, isSsrBuild }) => ({
    plugins: [react()],
    // public/ is served by the Express server (src/server.tsx), not copied into the build
    publicDir: false,
    ssr: {
        // CommonJS packages whose default export Node's ES module loader (used by the dev
        // server) resolves differently from the bundle; let Vite use their ES module builds.
        // Only for the dev server: the production bundle loads their CommonJS builds correctly.
        noExternal: command === 'serve' ? ['@loadable/component'] : [],
    },
    build: isSsrBuild ? {
        // server bundle: build/server.js, started by pm2 (see ecosystem.config.template.js)
        outDir: 'build',
        // the client build is already in build/client
        emptyOutDir: false,
        rolldownOptions: {
            input: 'src/index.ts',
            output: {
                format: 'cjs',
                entryFileNames: 'server.js',
            },
        },
    } : {
        // browser bundle, referenced through the manifest by src/frontendRoute.tsx
        outDir: 'build/client',
        manifest: true,
        rolldownOptions: {
            input: 'src/client.tsx',
        },
    },
    test: {
        environment: 'jsdom',
        globals: true,
        include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
}));
