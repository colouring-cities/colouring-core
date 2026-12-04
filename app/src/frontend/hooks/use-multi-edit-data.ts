import { useQuery } from './use-query';
import { parseJsonOrDefault } from '../../helpers';

export function useMultiEditData(): [object | undefined, string | undefined] {
    const query = useQuery();

    const dataString = query.data;
    if(dataString == undefined) {
        return [undefined, undefined];
    }
    if(Array.isArray(dataString)) {
        return [undefined, 'Invalid parameters supplied'];
    }

    const parsed: unknown = parseJsonOrDefault(dataString);

    if(parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return [undefined, 'Invalid parameters supplied'];
    }
    if(Object.values(parsed).some(x => x == undefined)) {
        return [undefined, 'Cannot copy empty values'];
    }

    return [parsed, undefined];
}
