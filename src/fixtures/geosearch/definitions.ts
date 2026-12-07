import type { Extent } from '@/geo/api';
import type { ProvCode, ProvinceInfo, SourceKey } from './dov-tools';

/**
 * FSA / NTS / Address / Name / LatLon
 */
export type FlavourKey = 'fsa' | 'nts' | 'add' | 'nme' | 'llg';

/**
 * In latlon.  [lower lon, lower lat, upper lon, upper lat]
 */
export type BoundingBox = [number, number, number, number];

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

export interface CustomSearchData {
    name: string;

    bbox: BoundingBox;

    prov: ProvCode;

    /**
     * Used internally to speed up searching. Not supplied on the config.
     */
    cleanName?: string;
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
    /**
     * Technically obsolete
     * TODO delete?
     */
    code: string;

    /**
     * Category name
     */
    catName: string;

    /**
     * code to identify this source (should be same across langs, can be shared across multiple custom sources)
     */
    sourceCode: string; // TODO i dont think we need this anymore

    /**
     * visible name of this source. Will use category name if missing
     */
    sourceName: string;

    /**
     * Searchable data
     */
    data: Array<CustomSearchData>;

    onSearch: (term: string) => Promise<SearchResultItem[]>;
}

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
     * RAMP order. Major buckets of sorting (special results, config category sort)
     * Lower number appears higher in the list
     */
    rOrder: number;

    /**
     * Levenshtein order. Dictates order within a RAMP order bucket.
     * Lower number appears higher in the list
     */
    lOrder: number;
}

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
    results: Array<SearchResultItem>;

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

export interface GeoSearchConfig {
    /**
     * Url override
     */
    serviceUrl?: string;

    /**
     * Custom search sources
     */
    customSources?: Array<CustomSearchSource>;

    // TODO still support?
    fsaBoundaries?: { serviceUrl: string; keyField: string };

    settings?: {
        /**
         * Restrict sources from the server.
         */
        serviceSources?: Array<SourceKey>;

        /**
         * Prioritized sort order of categories. Needs to be the name, not old codes.
         * Things not in the list will come after things in the list.
         * If monolingual config, put both languages in zippered order.  ["Lake", "Lac", "Road", "Rue"]
         */
        sortOrder: Array<string>;
    };
}
