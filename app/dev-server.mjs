/**
 * Development server: the Express app from src/server.tsx with Vite in middleware mode
 * - browser code is served by Vite, with hot module reloading
 * - server code is loaded through Vite on each request, so changes apply without a restart
 *
 */
import express from 'express';
import { createServer } from 'vite';

const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
});

const app = express();
app.use(vite.middlewares);
app.use(async (req, res, next) => {
    try {
        // used by src/frontendRoute.tsx to add Vite's client and React Refresh scripts
        res.locals.transformHtml = (html) => vite.transformIndexHtml(req.originalUrl, html);
        const { default: server } = await vite.ssrLoadModule('/src/server.tsx');
        server(req, res, next);
    } catch (error) {
        vite.ssrFixStacktrace(error);
        next(error);
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log('🚀  started (development)');
}).on('error', error => {
    console.log(error);
});
