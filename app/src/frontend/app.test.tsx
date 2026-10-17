import type { Mock } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

import { App } from './app';

// tell React that rendering in this test is wrapped in act()
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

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
    test('renders without exploding', async () => {
        const div = document.createElement('div');
        const root = createRoot(div);
        // React 18 renders asynchronously; act() waits for the render to finish
        await act(async () => {
            root.render(
                <MemoryRouter>
                    <App revisionId="0" />
                </MemoryRouter>
            );
        });
        expect(div.innerHTML).not.toBe('');
        act(() => root.unmount());
    });
});
