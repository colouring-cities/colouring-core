import { CCConfig } from './cc-config';
import ccConfigJson from './cc-config.json';

function numberPair(name: string, values: number[]): [number, number] {
    if (values.length !== 2) {
        throw new Error(`cc-config.json: ${name} must list 2 numbers, found ${values.length}`);
    }
    return [values[0], values[1]];
}

function numberQuad(name: string, values: number[]): [number, number, number, number] {
    if (values.length !== 4) {
        throw new Error(`cc-config.json: ${name} must list 4 numbers, found ${values.length}`);
    }
    return [values[0], values[1], values[2], values[3]];
}

export const ccConfig: CCConfig = {
    ...ccConfigJson,
    initialMapPosition: numberPair('initialMapPosition', ccConfigJson.initialMapPosition),
    bbox: numberQuad('bbox', ccConfigJson.bbox),
};
