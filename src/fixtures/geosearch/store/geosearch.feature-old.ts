import type { CustomSearchSource, IGeosearchConfig, IProvinceInfo, SearchResultItem } from '../definitions';
import { FSATOKEN } from '../definitions';

/**
 * A class/interface that wraps around a GeoSearch object and provides additional services.
 * Can consume an optional config object upon creation.
 * The config structure can be found in schema.json, look for #/$defs/geosearch
 */
export class GeoSearchUI {
    config: IGeosearchConfig;

    constructor(language: string, uConfig: any) {
        // If there's a geosearch config in the configuration file, set the URLs if they are provided.

        // construct a query url with a token for the FSA

        let fsaUrl = '';
        const fsaLookup: any = uConfig?.fsaBoundaries;
        if (fsaLookup && fsaLookup.serviceUrl) {
            const fsaField = fsaLookup.keyField || 'CFSAUID';

            fsaUrl = `${fsaLookup.serviceUrl}/query/?where=${fsaField}%3D'${FSATOKEN}'&outFields=${fsaField}&returnGeometry=true&f=json`;
        }
    }
}

export default {
    feature: 'geoSearch',
    GeoSearchUI
};
