import express from 'express';
import fs from 'fs';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import serialize from 'serialize-javascript';

import {
    getBuildingById,
    getBuildingUPRNsById,
    getBuildingPlanningDataById,
    getLatestRevisionId,
    getUserVerifiedAttributes
} from './api/services/building/base';
import { getUserById } from './api/services/user';
import { App } from './frontend/app';
import { parseBuildingURL } from './parse';
import asyncController from './api/routes/asyncController';

import { ccConfig as config } from './cc-config-values';


/** One record of the manifest written by 'vite build' */
interface ManifestChunk {
    file: string;
    css?: string[];
    imports?: string[];
}

/**
 * Collect stylesheets of a chunk and of every chunk it imports statically.
 * Vite injects CSS of dynamically imported chunks at runtime, but CSS of
 * statically imported chunks must be linked from the HTML.
 * See https://vite.dev/guide/backend-integration
 */
function collectChunks(
    manifest: Record<string, ManifestChunk>,
    key: string,
    seen: Set<string>,
    css: Set<string>,
    preloads: Set<string>
): void {
    if (seen.has(key)) {
        return;
    }
    seen.add(key);
    const chunk = manifest[key];
    for (const file of chunk.css ?? []) {
        css.add(file);
    }
    for (const imported of chunk.imports ?? []) {
        preloads.add(manifest[imported].file);
        collectChunks(manifest, imported, seen, css, preloads);
    }
}

/**
 * Script and stylesheet tags for the browser bundle
 * - production: hashed file names from the manifest written by 'vite build'
 * - development: the source entry point, served by the Vite dev server (see dev-server.mjs)
 */
function getAssetTags(): string {
    if (import.meta.env.DEV) {
        return '<script type="module" src="/src/client.tsx"></script>';
    }
    // path relative to the app directory, the working directory of the server
    const manifest: Record<string, ManifestChunk> =
        JSON.parse(fs.readFileSync('build/client/.vite/manifest.json', 'utf8'));
    const entryKey = 'src/client.tsx';
    const css = new Set<string>();
    const preloads = new Set<string>();
    collectChunks(manifest, entryKey, new Set<string>(), css, preloads);
    return [
        ...Array.from(css, file => `<link rel="stylesheet" href="/${file}">`),
        `<script type="module" src="/${manifest[entryKey].file}"></script>`,
        ...Array.from(preloads, file => `<link rel="modulepreload" href="/${file}">`)
    ].join('\n');
}
const assetTags = getAssetTags();


const frontendRoute = asyncController(async (req: express.Request, res: express.Response) => {
    const context: any = {}; // TODO: remove any
    const data: any = {}; // TODO: remove any
    context.status = 200;

    const userId = req.session.user_id;
    const buildingId = parseBuildingURL(req.url);
    const isBuilding = (typeof (buildingId) !== 'undefined');
    if (isBuilding && isNaN(buildingId)) {
        context.status = 404;
    }

    try {
        let [user, building, uprns, planningData, userVerified, latestRevisionId] = await Promise.all([
            userId ? getUserById(userId) : undefined,
            isBuilding ? getBuildingById(
                buildingId,
                { userDataOptions: userId ? { userId, userAttributes: true } : null }
            ) : undefined,
            isBuilding ? getBuildingUPRNsById(buildingId) : undefined,
            isBuilding ? getBuildingPlanningDataById(buildingId) : undefined,
            (isBuilding && userId) ? getUserVerifiedAttributes(buildingId, userId) : {},
            getLatestRevisionId()
        ]);

        if (isBuilding && typeof (building) === 'undefined') {
            context.status = 404;
        }
        data.user = user;
        data.building = building;
        data.user_verified = userVerified;
        if (data.building != null) {
            data.building.uprns = uprns;
        }
        if (data.building != null) {
            data.building.planning_data = planningData;
        }
        data.latestRevisionId = latestRevisionId;
        await renderHTML(context, data, req, res);
    } catch(error) {
        console.error(error);
        data.user = undefined;
        data.building = undefined;
        data.user_verified = {}
        data.latestRevisionId = 0;
        context.status = 500;
        await renderHTML(context, data, req, res);
    }
});

async function renderHTML(context, data, req, res) {
    const markup = renderToString(
        <StaticRouter context={context} location={req.url}>
            <App
                user={data.user}
                building={data.building}
                revisionId={data.latestRevisionId}
                user_verified={data.user_verified}
            />
        </StaticRouter>
    );

    if (context.url) {
        res.redirect(context.url);
    } else {
        let html = `<!doctype html>
    <html lang="">
    <head>
        <meta http-equiv="X-UA-Compatible" content="IE=edge" />
        <meta charset="utf-8" />

        <meta property="og:url"                content="https://colouring.london" />
        <meta property="og:type"               content="website" />
        <meta property="og:title"              content="Colouring ${config.cityName}" />
        <meta property="og:description"        content="Colouring ${config.cityName} is a knowledge exchange platform collecting information on every building in ${config.cityName}, to help make the city more sustainable." />
        <meta property="og:locale"             content="en_GB" />
        <meta property="og:image"              content="https://colouring.london/images/logo-cl-square.png" />

        <link rel="manifest" href="site.webmanifest">

        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black">
        <meta name="apple-mobile-web-app-title" content="Colouring ${config.cityName}">
        <link rel="apple-touch-icon" href="icon-192x192.png">

        <meta name="mobile-web-app-capable" content="yes">
        <link rel="icon" sizes="192x192" href="icon-192x192.png">

        <title>Colouring ${config.cityName}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
        <style>
          @font-face {
            font-family: 'glacial_cl';
            src: url('/fonts/glacialindifference-regular-webfont.woff2') format('woff2'),
            url('/fonts/glacialindifference-regular-webfont.woff') format('woff');
            font-weight: normal;
            font-style: normal;
          }
        </style>
        ${assetTags}
    </head>
    <body>
        <div id="root">${markup}</div>
        <script>
          window.__PRELOADED_STATE__ = ${serialize(data)}
        </script>
    </body>
</html>`;
        // in development, Vite adds its client and React Refresh scripts
        if (res.locals.transformHtml) {
            html = await res.locals.transformHtml(html);
        }
        res.status(context.status).send(html);
    }
}

export default frontendRoute;
