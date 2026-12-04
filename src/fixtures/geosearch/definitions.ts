import type { Extent } from '@/geo/api';
import type { ProvCode, ProvinceInfo } from './dov-tools';

/*
export interface IGenericObjectType {
    [key: string]: string;
}
*/

/**
 * FSA / NTS / Address / Name / LatLon
 */
export type FlavourKey = 'fsa' | 'nts' | 'add' | 'nme' | 'llg';

/**
 * Source of the result. Matches the keys param values on the geolocator api, except for 'latlon'.
 * Note that custom sources can add more keys (happens at runtime, no typecheck)
 */
export type SourceKey = 'geonames' | 'nominatim' | 'locate' | 'fsa' | 'nts' | 'latlon';

/**
 * In latlon.  [lower lon, lower lat, upper lon, upper lat]
 */
export type BoundingBox = [number, number, number, number];

/**
 * Config object is used by all query classes.
 * this is a flattened version from the actual RAMP config. Easier to bind to.
 */
export interface IGeosearchConfig {
    // TODO nuke this

    // geoNameUrl: string;
    // geoLocateUrl: string;
    fsaUrl: string;
    categories: string[];
    /**
     * These are concise codes in a priority order. Anything not in the list will come after codes in the list.
     * If empty list, the levenshtein sort is used.
     */
    sortOrder: string[];
    disabledSearchTypes: string[];
    maxResults: number;
    //  officialOnly: boolean;  dead
    // language: string;  from the store
    //  types: ITypes;  from the store, dov-tools
    // provinces: IProvinces;  from the store, dov-tools
    customSources: CustomSearchSource[];
}

/**
 * Individual record from the geoname service
 */
export interface INameResponse {
    name: string;
    location: string;
    province: { code: string };
    concise: { code: string };
    latitude: number;
    longitude: number;
    bbox: number[];
}

/**
 * Extra info about a search term (what the user typed)
 */
export interface SearchTermMetadata {
    /**
     * Genereal flavour of the search term (if it aligns with one of our special categories)
     */
    flav: FlavourKey;

    /**
     * The term with any text cleanup
     */
    cleanTerm: string;

    /**
     * The lat of search term as a number, if the term was a lat/lon.  Zero otherwise.
     */
    lat: number;

    /**
     * The lon of search term as a number, if the term was a lat/lon.  Zero otherwise.
     */
    lon: number;
}

/**
 * This is the NrCan / Geogratis service named "geolocator", not the geolocator thing on the browser that doxxes your location.
 */
export interface GeoLocatorServiceResult {
    key: SourceKey;

    /**
     * This can be a comma delimited thing of "Name, Near Location, Larger Location"
     */
    name: string;

    /**
     * Full name, in language of request
     */
    province: string;

    /**
     * In language of request, can be blank
     */
    category: string;

    lat: number;

    lon: number;

    bbox: BoundingBox | null;

    /**
     * Not using these, they seem to vary wildly based on the key of the record
     */
    tag: Array<string>;
}

/**
 * Custom geosearch search source structure
 *
 * @interface CustomSearchSource
 * @property {String} code Unique code identifier for the type
 * @property {String} catName Category name for the type
 * @property {(term: string) => Promise<SearchResultItem[]>} onSearch Function that searches by a term and returns matching results
 */

export interface CustomSearchSource {
    code: string;
    catName: string;
    onSearch: (term: string) => Promise<SearchResultItem[]>;
}

/**
 * Query result object from geoname service
 */
export interface IRawNameResult {
    items: INameResponse[];
}

/**
 * Individual record from the geolocation service
 */
export interface ILocationResponse {
    title: string;
    type?: string;
    bbox?: number[];
    geometry: { coordinates: number[] };
}

export type LocationResponseList = ILocationResponse[];

/**
 * used for injecting the desired code in the fsa query url
 */
export const FSATOKEN = '~FSA~';

/**
 * Individual search result thing
 */
export interface SearchResultItem {
    /**
     * Primary display name
     */
    name: string;

    /**
     * What shows on the second line.
     */
    category: string;

    /**
     * Bounding box to zoom to, in Latlon
     */
    bbox: BoundingBox;

    /**
     * What the source of this entry was
     */
    flav: FlavourKey;

    /**
     * Origin of the result
     */
    source: SourceKey;

    /**
     * Location name of the local area the result is situated in. Typically only present in openstreetmap results
     */
    minorLoc?: string;

    /**
     * Location name of larger area the result is situated in.
     */

    majorLoc?: string; // this used to be .location.city

    /**
     * Province information object
     */
    province?: ProvinceInfo;

    /**
     * Lower number appears higher in the list
     */
    order: number;
}

export type SearchResultList = Array<SearchResultItem>;

/**
 * Result collection of stuff
 */
export interface QueryResponse {
    /**
     * Error messages
     */
    // TODO does this make sense anymore? There is but one service now. Just have a single string? Just have a boolean for success?
    //      would there be any other message other than "server dead"?
    failedServs: Array<string>;

    /**
     * Results list
     */
    results: SearchResultList;

    // TODO possibly add:
    // - the pattern regex result?? nah prob not, its ui only thing
}

/**
 * Additional filters for a query
 */
export interface QueryFilters {
    // indicates global ban on sources. act as if they dont exist
    sources?: Array<SourceKey>;

    /**
     * Filter a specific source
     */
    source?: SourceKey;
    province?: ProvCode;

    /**
     * Filter results to this extent.
     */
    extent?: Extent;
}

// TODO smarter to combine this with QueryFilters above? seems this and extent: Extent|undefined serve the same purpose
/**
 * Parameters for the map extent filter
 */
export interface MapExtentFilter {
    /**
     * The extent to filter against
     */
    extent: Extent;
    /**
     * If we are filtering against what is visible on the map
     */
    visible: boolean;
}
