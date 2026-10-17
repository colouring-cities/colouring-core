import type { Mock } from 'vitest';
import React from 'react';
import ReactDOM from 'react-dom';
import { MemoryRouter } from 'react-router-dom';

import { App } from './app';

const originalFetch = global.fetch;

beforeAll(() => {
    global.fetch = vi.fn(() =>
        Promise.resolve({
            ok: true,
            status: 200,
            json: () =>
                Promise.resolve({
                    type: "FeatureCollection",
                    features: [], // Ensure this is an array, even if empty
                }),
            headers: new Headers(),
            redirected: false,
            statusText: "OK",
            type: "basic",
            url: "",
            clone: vi.fn(),
            body: null,
            bodyUsed: false,
            text: vi.fn(),
            blob: vi.fn(),
            formData: vi.fn(),
            arrayBuffer: vi.fn(),
        })
    ) as Mock;
});

afterAll(() => {
    global.fetch = originalFetch;
});

describe('<App />', () => {
    test('renders without exploding', () => {
        const div = document.createElement('div');
        ReactDOM.render(
            <MemoryRouter>
                <App revisionId="0" />
            </MemoryRouter>,
            div
        );
    });
});
