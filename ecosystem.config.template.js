// Template for production ecosystem file

// Copy this file and edit to set up pm2 config
// DO NOT COMMIT details to this file (publicly visible)
// See https://pm2.io/doc/en/runtime/guide/ecosystem-file/ for docs
module.exports = {
    apps: [
        {
            name: "colouringlondon",
            // the server reads build/client/.vite/manifest.json, build/client/assets,
            // public/ and map_styles/ relative to its working directory, so it must
            // run with app/ as its working directory (it refuses to start otherwise,
            // see app/src/checkWorkingDirectory.ts)
            cwd: "./app",
            script: "./build/server.js",
            instances: 2,
            env: {
                // required: build/server.js refuses to start without it (see app/src/index.ts)
                NODE_ENV: "production",
                PGHOST: "hostname",
                PGPORT: 5432,
                PGDATABASE: "databasename",
                PGUSER: "username",
                PGPASSWORD: "longrandomsecret",
                APP_COOKIE_SECRET: "longrandomsecret",
                TILECACHE_PATH: "/path/to/tile/cache",
                MAIL_SERVER_HOST: "mail_hostname",
                MAIL_SERVER_PORT: 587,
                MAIL_SERVER_USER: "mail_username",
                MAIL_SERVER_PASSWORD: "longrandompassword",
                WEBAPP_ORIGIN: "https://beta.colouring.london",
                EXTRACTS_DIRECTORY:"/path/to/extracts",
            }
        }
    ]
}
