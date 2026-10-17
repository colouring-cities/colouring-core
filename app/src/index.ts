/**
 * Load server and listen
 *
 */
import http from 'http';

import app from './server';

const server = http.createServer(app);

server.listen(process.env.PORT || 3000, () => {
    console.log('🚀  started');
}).on('error', error => {
    console.log(error);
});

