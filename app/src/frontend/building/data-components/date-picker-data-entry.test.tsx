import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';

import DataPickerDataEntry from './date-picker-data-entry';

// tell React that rendering in this test is wrapped in act()
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('<DataPickerDataEntry />', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
    });

    function render(props: { value: string; mode: 'view' | 'edit'; onChange?: (key: string, value: any) => void }) {
        act(() => root.render(<DataPickerDataEntry slug="test_date" title="Test date" {...props} />));
        return container.querySelector('input');
    }

    // times without a time zone are parsed as local time, so the tests do not depend on the time zone
    it('shows the date as dd/MM/yyyy', () => {
        const input = render({ value: '2020-03-05T12:00', mode: 'edit' });
        expect(input.value).toBe('05/03/2020');
        expect(input.disabled).toBe(false);
    });

    it('shows the placeholder when there is no date', () => {
        const input = render({ value: null, mode: 'edit' });
        expect(input.value).toBe('');
        expect(input.placeholder).toBe('Select a date');
    });

    it('is disabled in view mode', () => {
        const input = render({ value: '2020-03-05T12:00', mode: 'view' });
        expect(input.disabled).toBe(true);
    });

    it('reports a picked day through onChange', () => {
        const onChange = vi.fn();
        const input = render({ value: '2020-03-05T12:00', mode: 'edit', onChange });

        act(() => input.click());
        const day = container.querySelector<HTMLElement>(
            '.react-datepicker__day--010:not(.react-datepicker__day--outside-month)'
        );
        act(() => day.click());

        expect(onChange).toHaveBeenCalledTimes(1);
        const [key, value] = onChange.mock.calls[0];
        expect(key).toBe('test_date');
        expect([value.getFullYear(), value.getMonth() + 1, value.getDate()]).toEqual([2020, 3, 10]);
    });
});
