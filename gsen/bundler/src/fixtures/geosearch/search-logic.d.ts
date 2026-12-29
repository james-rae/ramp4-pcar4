import { BoundingBox, FlavourKey, GeoLocatorServiceResult, QueryFilters, QueryResponse, SearchResultItem } from './definitions';
import { ProvinceInfo, SourceKey } from './dov-tools';
import { GeosearchStore } from './store';
/**
 * Runs a url that expects a JSON return value. Returns the result when it arrives
 * @param url
 * @returns
 */
export declare const jsonRequest: (url: string) => Promise<Array<GeoLocatorServiceResult>>;
/**
 * Strips any nasty chars from a search term, and trims it
 */
export declare function cleanSearchTerm(rawTerm: string): string;
/**
 * Create a Search Result Item
 */
export declare function makeSRI(name: string, flav: FlavourKey, source: SourceKey, bbox: BoundingBox, lat: number, lon: number, category: string, rampOrder?: number, minorLoc?: string, majorLoc?: string, prov?: ProvinceInfo): SearchResultItem;
/**
 * Takes a string and converts it to an equivalent string that is lowercase and
 * has all accents removed from letters (e.g. é becomes e )
 */
export declare function lowerNoAccent(val: string): string;
/**
 * Make the regex that search result items use for determining what to highlight
 * (accounting for character accents).
 *
 * @param {string} searchTerm current geosearch search value term. It has already been cleaned of forbidden characters
 */
export declare function makeSearchHighlightRegex(searchTerm: string): string;
/**
 * Helper function that filters results based on query parameters.
 */
export declare function filterResults(searchFilter: QueryFilters, data: Array<SearchResultItem>): Array<SearchResultItem>;
/**
 * Executes a search, collects data from all valid sources, sorts based on rules.
 * Does not filter the result.
 * @param searchTerm what the user typed, pre-cleaned up ( using cleanSearchTerm() )
 * @param gsStore access to the geosearch store
 * @param sourceOverride allows an API call to use a different set of service sources than what the config dictated
 * @returns
 */
export declare function searchOrchestrator(searchTerm: string, gsStore: GeosearchStore, sourceOverride?: Array<SourceKey>): Promise<QueryResponse>;
