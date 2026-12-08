import type { SearchResultList } from '../definitions';

/**
 * This is the default "search some text" algo. Used when a fancy case is not detected (no LatLon, FSA, NTS)
 */
const runTextQuery = async (queryPayload: QueryPayload): Promise<void> => {
    // run a name search against the name service.
    // run an address search against the location service, if enabled

    const config = queryPayload.config;

    await runGeoNameTextQuery(queryPayload);

    if (config.categories.length === 0 || config.categories.includes('ADDR')) {
        // address results are allowed

        const rawAddressResults = await runLocationQuery(queryPayload);

        const addrSortIdx = config.sortOrder.indexOf('ADDR');
        const addrSortOrder = addrSortIdx >= 0 ? addrSortIdx : config.sortOrder.length;

        // convert to universal form
        const finalAddressResults: SearchResultList = rawAddressResults
            .filter(rar => rar.type?.includes('Street'))
            .map(address => {
                const [name, city, province] = address.title.split(', ');

                const coord = address.geometry.coordinates;
                const lat = coord[1];
                const lon = coord[0];

                return {
                    name,
                    flav: 'add',
                    bbox: fakeBBox(lon, lat, 0.002),
                    type: config.types.allTypes.ADDRESS,
                    location: {
                        city: city.split(' Of ').pop(), // prevents redundant label i.e. 'City Of Kingston'
                        province: config.provinces.nameToProvince(province)
                    },
                    order: addrSortOrder
                };
            });

        queryPayload.addResult(finalAddressResults);
    }
};
