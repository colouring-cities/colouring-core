/**
 * Client-side entry point to shared frontend React App
 *
 */
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { App } from './frontend/app';

const data = (window as any).__PRELOADED_STATE__; // TODO: remove any

hydrateRoot(
    document.getElementById('root'),
    <BrowserRouter>
        <App
            user={data.user}
            building={data.building}
            user_verified={data.user_verified}
            revisionId={data.latestRevisionId}
        />
    </BrowserRouter>
);
