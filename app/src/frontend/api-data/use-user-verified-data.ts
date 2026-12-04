import { useCallback, useEffect, useState } from 'react';

import { UserVerified } from '../models/building';
import { apiGet } from '../apiHelpers';

export function useUserVerifiedData(buildingId: number | undefined, preloadedData: UserVerified | undefined): [UserVerified | undefined, (updatedBuilding: UserVerified | undefined) => void, () => void] {
    const [userVerifyData, setUserVerifyData] = useState<UserVerified | undefined>(preloadedData);
    const [isOld, setIsOld] = useState<boolean>(preloadedData == undefined);

    const fetchData = useCallback(async () => {
        if(buildingId == undefined) {
            setUserVerifyData(undefined);
            setIsOld(false);
            return;
        }
        try {
            const userVerify = await apiGet(`/api/buildings/${buildingId}/verify.json`);

            setUserVerifyData(userVerify);
        } catch(error) {
            console.error(error);
            // TODO: add UI for API errors
        }
        setIsOld(false);
    }, [buildingId]);

    useEffect(() => {
        return () => {
            setIsOld(true);
        }
    }, [buildingId]);

    useEffect(() => {
        if(isOld) {
            fetchData();
        }
    }, [isOld])

    return [userVerifyData, setUserVerifyData, () => setIsOld(true)];
}
