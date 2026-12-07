/**
 * Load server and listen
 *
 */
import http from 'http';

// must come before ./server, which reads build files as soon as it is loaded
import './checkWorkingDirectory';
import app from './server';

// src/server.tsx enables 'trust proxy' and secure session cookies only when Express sees
// NODE_ENV=production, and Express hides stack traces from error responses only then.
// A production build started without it would silently run without those protections.
if (import.meta.env.PROD && app.get('env') !== 'production') {
    throw new Error(
        'build/server.js is a production build: run it with NODE_ENV=production ' +
        '(see ecosystem.config.template.js, or use npm run start:prod)'
    );
}

const server = http.createServer(app);

server.listen(process.env.PORT || 3000, () => {
    console.log('🚀  started');
}).on('error', error => {
    console.log(error);
});

