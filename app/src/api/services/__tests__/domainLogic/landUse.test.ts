import _ from 'lodash';

import { ArgumentError } from '../../../errors/general';
import { LandUseState, updateLandUse } from '../../domainLogic/landUse';

const testGroupToOrder = {
    'Agriculture': 'Agriculture And Fisheries',
    'Fisheries': 'Agriculture And Fisheries',
    'Manufacturing': 'Industry And Business',
    'Offices': 'Industry And Business'
};

const testAllowedGroups = Object.keys(testGroupToOrder);

jest.mock('../../../dataAccess/landUse', () => ({
    getLandUseOrderFromGroup: jest.fn((groups: string[]) => {
        const orders = _.chain(groups).map(g => testGroupToOrder[g]).uniq().value();

        let result: string | null;
        if(orders.length == 0) result = null;
        else if(orders.length == 1) result = orders[0];
        else result = 'Mixed Use';
        
        return Promise.resolve(result);
    }),
    isLandUseGroupAllowed: jest.fn((group: string) => {
        return testAllowedGroups.includes(group);
    })
}));

describe('updateLandUse()', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it.each([
        [['Agriculture'], {
            landUseGroup: ['Agriculture'],
            landUseOrder: 'Agriculture And Fisheries'
        }],
        [['Fisheries'], {
            landUseGroup: ['Fisheries'],
            landUseOrder: 'Agriculture And Fisheries'
        }],
        [['Agriculture', 'Offices'], {
            landUseGroup: ['Agriculture', 'Offices'],
            landUseOrder: 'Mixed Use'
        }]
    ])('Should derive land use order from group',
        async (landUseGroupUpdate: string[], expectedUpdate: LandUseState) => {
            const result = await updateLandUse(landUseGroupUpdate);

            expect(result).toEqual(expectedUpdate);
        }
    );

    it('Should have no land use order when there are no land use groups', async () => {
        const result = await updateLandUse([]);

        expect(result).toEqual({
            landUseGroup: [],
            landUseOrder: null
        });
    });

    it.each([
        [['Blah'], "'Blah' is not a valid Land Use Group"],
        [['Agriculture', 'Zonk'], "'Zonk' is not a valid Land Use Group"],
        [['Zonk', 'Blah'], "'Zonk' is not a valid Land Use Group"]
    ])('Should throw ArgumentError when invalid land use group supplied', async (groups: string[], message: string) => {
        const resultPromise = updateLandUse(groups);

        await expect(resultPromise).rejects.toBeInstanceOf(ArgumentError);
        await expect(resultPromise).rejects.toHaveProperty('argumentName', 'landUseUpdate');
        await expect(resultPromise).rejects.toHaveProperty('message', message);
    });

    it('Should throw ArgumentError when duplicate land use groups supplied', async () => {
        const resultPromise = updateLandUse(['Agriculture', 'Agriculture']);

        await expect(resultPromise).rejects.toBeInstanceOf(ArgumentError);
        await expect(resultPromise).rejects.toHaveProperty('argumentName', 'landUseUpdate');
        await expect(resultPromise).rejects.toHaveProperty('message', 'Cannot supply duplicate Land Use Groups');
    });

});
