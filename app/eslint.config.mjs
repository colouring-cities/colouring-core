import { defineConfig, globalIgnores } from "eslint/config";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import react from "eslint-plugin-react";
import vitest from "@vitest/eslint-plugin";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
    baseDirectory: __dirname,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all
});

export default defineConfig([
    globalIgnores(["**/node_modules/", "**/build", "test/fixtures", "test/tests"]),
    {
        extends: compat.extends(
            "eslint:recommended",
            "plugin:@typescript-eslint/eslint-recommended",
            "plugin:@typescript-eslint/recommended",
            "plugin:react/recommended",
        ),

        plugins: {
            "@typescript-eslint": typescriptEslint,
            react,
        },

        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.commonjs,
                ...globals.node,
            },

            parser: tsParser,
            ecmaVersion: 6,
            sourceType: "module",

            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
            },
        },

        settings: {
            react: {
                version: "detect",
            },
        },

        rules: {
            "no-console": "off",
            strict: ["error", "global"],
            curly: "warn",
            quotes: ["warn", "single"],
            indent: ["warn", 4],

            "no-multi-spaces": ["warn", {
                ignoreEOLComments: true,
            }],

            "comma-spacing": ["warn"],

            camelcase: ["warn", {
                ignoreDestructuring: true,
                properties: "never",
            }],

            "eol-last": ["warn", "always"],

            "no-multiple-empty-lines": ["warn", {
                max: 1,
            }],

            "prefer-const": "warn",
            "react/prop-types": "off",
        },
    },
    {
        files: ["**/*.{test,spec}.{ts,tsx}", "**/__tests__/**"],
        ...vitest.configs.recommended,

        languageOptions: {
            globals: {
                ...globals.vitest,
            },
        },
    },
]);