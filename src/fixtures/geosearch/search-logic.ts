// Handles the act of searching for stuff

import type { CustomSearchSource, FlavourKey, QueryFilters, SearchResultItem, SourceKey } from './definitions';
import type { GeosearchStore } from './store';
import to from 'await-to-js';
import axios from 'redaxios';

/**
 * Runs a url that expects a JSON return value. Returns the result when it arrives
 * @param url
 * @returns
 */
export const jsonRequest = async (url: string): Promise<any> => {
    const [rErr, rRes] = await to(axios.get(url));

    if (rErr) {
        console.error('Request error from ' + url);
        console.error(rErr);
        return Promise.reject('Could not load results from remote service.');
    } else {
        return rRes.data;
    }
};

/**
 * Generate a search url.
 * Lat / Lon params are ignored if useLocate is true
 *
 * @param queryPayload the query inputs, used to configure the url
 * @param useLocate if true, uses the GeoLocation service (street addresses, FSA, NTS). Otherwise uses the GeoName service (named locations, default)
 * @param lat if provided, does a search based on co-ords instead of name.
 * @param lon if provided, does a search based on co-ords instead of name.
 * @returns the url
 */
const getUrl = (queryPayload: QueryFilters, useLocate?: boolean, lat?: number, lon?: number): string => {
    // TODO get rid of useLocate
    // TODO add source to queryfilters.
    //      decide how to do that.  we have DOV of the server (locate, nominatim, fsa, nts)
    //      but we also have our internal "search type" from the regex (FlavourKey)
    //      latlon needs a format (`lat,lon` or `(lat,lon)`, test it out).  for latlong we can pass in the formatted thing as the search term
    //      fsa & nts need a keys applied
    //      address and name are standard now
    //      make hte choice when we know when this gets called: pre or post regex (prob post)

    // params needed:
    // lang
    // base url
    // search string (pre-formatted)
    // optional keys array/string

    // TODO this needs this.$vApp.$pinia param
    //      alternately pass in the url.
    const gsStore = useGeosearchStore();
    let url = gsStore.serviceUrl;

    const config = queryPayload.config;
    if (useLocate) {
        // URL for FSA and NFA search
        url = config.geoLocateUrl + '?q=' + queryPayload.query;
    } else {
        if (lat && lon) {
            // lat long URL
            url = `${config.geoNameUrl}?lat=${lat}&lon=${lon}&num=${config.maxResults}`;
        } else {
            // plain name based search
            url = `${config.geoNameUrl}?q=${queryPayload.query}&num=${config.maxResults}`;
        }
    }

    return url;
};

/**
 * Makes a bbox around a point based lon lat
 *
 * @param lon longitude
 * @param lat latitude
 * @param expand factor (in degrees) to push out each side
 * @returns four number bbox array
 */
// TODO revist: is this still needed? What results are using this?
const fakeBBox = (lon: number, lat: number, expand: number): Array<number> => [
    lon + expand,
    lat - expand,
    lon - expand,
    lat + expand
];

/**
 * Tests a string against a goal string and returns a levenshtein distance number.
 * The lower the number, the better the match.
 *
 * @param goalText gold standard text we are comparing against
 * @param testText text to evaluate against the goal
 * @returns a weight number
 */
function levenshteinDistance(goalText: string, testText: string): number {
    // sanitize strings
    testText = testText.toLowerCase().trim();
    goalText = decodeURI(goalText.toLowerCase().replace('*', ''));

    /* Use a modified levenshtein distance algorithm to compute the 'distance' between the query and the result.
         The distance is computed by assessing each letter where:
         - insertion costs 0.2
         - deletion, substitution cost 1
        */
    const levDistance = [];
    for (let i = 0; i <= testText.length; i++) {
        levDistance[i] = [i];
        for (let j = 1; j <= goalText.length; j++) {
            levDistance[i][j] =
                i === 0
                    ? j
                    : Math.min(
                          levDistance[i][j - 1] + 1, // delete
                          levDistance[i - 1][j] + 0.2, // insert
                          levDistance[i - 1][j - 1] + (goalText[j - 1] === testText[i - 1] ? 0 : 1) // substitute
                      );
        }
    }
    return levDistance[testText.length][goalText.length];
}

/**
 * Takes a string and converts it to an equivalent string that is lowercase and
 * has all accents removed from letters (e.g. é becomes e )
 */
export function lowerNoAccent(val: string): string {
    // trickery to convert accent characters to their base letters.
    // the NFD thing converts to unicode "canonical decomposition". This splits stuff like ö into an o and a unicode for the dots.
    // the replace targets the range of unicode that represent the different accent symbols.  so we're essentially stripping them out.
    // then we to-lower which does that but also re-assembles everything into a basic string

    return val
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

/**
 * Make the regex that search result items use for determining what to highlight
 * (accounting for character accents).
 *
 * @param {string} searchTerm current geosearch search value term
 */
export function makeSearchHighlightRegex(searchTerm: string): string {
    // List of all character accents
    // (NOTE: probably not a comprehensive list, add more as encountered)
    const accentedChars: { [key: string]: string } = {
        a: 'àáâãäåāăąǎȁȃȧạảấầẩẫậắằẳẵặ',
        b: 'ḃɓḅḇ',
        c: 'çćĉċč',
        d: 'ďḋḍḏḑḓ',
        e: 'èéêëēĕėęěȅȇẹẻẽếềểễệ',
        f: 'ƒḟ',
        g: 'ĝğġģǧǵḡ',
        h: 'ĥȟḣḥḧḩḫẖ',
        i: 'ìíîïĩīĭįıȉȋịỉĩ',
        j: 'ĵǰɉ',
        k: 'ķĸƙḳḵ',
        l: 'ĺļľŀłḷḹḻḽ',
        m: 'ḿṁṃ',
        n: 'ñńņňŉŋǹṅṇṉṋ',
        o: 'òóôõöōŏőơǒǫǭȍȏȯọỏốồổỗộớờởỡợ',
        p: 'ṕṗ',
        r: 'ŕŗřȑȓṛṝṟ',
        s: 'śŝşšșṡṣṥṧṩ',
        t: 'ţťŧțṫṭṯṱẗ',
        u: 'ùúûüũūŭůűųưǔǖǘǚǜȕȗụủứừửữự',
        v: 'ṽṿ',
        w: 'ẁẃŵẅẇẉẋ',
        x: 'ẋẍ',
        y: 'ỳýŷÿỹȳẏẙỵỷỹ',
        z: 'źżžẑẓẕ'
    };

    // Strip out all accents first, to make life easier
    // For highlighting purposes, we want to treat accented characters as normal ones & vice versa
    searchTerm = lowerNoAccent(searchTerm);

    return searchTerm
        .trim()
        .split(/\s+/)
        .map(word =>
            Array.from(word)
                .map(c => {
                    // If character has accents, add them as equivalent replacements to the regex
                    if (Object.keys(accentedChars).includes(c)) {
                        return '[' + c + accentedChars[c] + ']';
                    }

                    // Replace bad characters with empty string
                    // Escape special regex characters (like '.'), so the string isn't broken
                    return c.replace(/["$!*+?^{}()|[\]\\]/g, '').replace(/[.\\]/g, '\\$&');
                })
                .join('')
        )
        .join('|');
}

/**
 * Regexes the raw input search, tries to determin a valid flavour, and makes a cleaned/parsed value
 * @param searchTerm
 * @param serviceSources
 */
function inspectSearchTerm(
    searchTerm: string,
    serviceSources: Array<SourceKey>
): { flav: FlavourKey; cleanTerm: string; lat: number; lon: number } {
    let cleanedInput: string;
    let searchFlav: FlavourKey = 'nme';
    let resultLat: number = 0;
    let resultLon: number = 0;

    // TODO want to get rid of the * being appended. new service doesn't care / doesn't like
    const latLngRegDD =
        /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?)(\s*[,|;\s]\s*)[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)[*]$/;
    const ntsReg = /^\d{2,3}[A-P]/;
    const fsaReg = /^[ABCEGHJKLMNPRSTVXY]\d[A-Z]/;

    if (latLngRegDD.test(searchTerm) && serviceSources.includes('latlon')) {
        // Lat/Long search in decimal degrees format
        searchFlav = 'llg';

        // search inputs have a "*" snuck onto them. the slice chops it off
        // TODO ideally the slice should go away
        cleanedInput = searchTerm.slice(0, -1);

        // remove extra spaces and delimiters (the filter). convert string numbers to floaty numbers
        // this will be [Latitude, Longitude], which is [y, x] so be careful!
        const coords = cleanedInput
            .split(/[\s|,|;|]/)
            .filter(n => !isNaN(n as any) && n !== '')
            .map(n => parseFloat(n));

        resultLat = coords[0];
        resultLon = coords[1];
    } else if (fsaReg.test(searchTerm) && serviceSources.includes('fsa')) {
        // FSA search (postal area code)
        searchFlav = 'fsa';

        cleanedInput = searchTerm.substring(0, 3).toUpperCase();
    } else if (ntsReg.test(searchTerm) && serviceSources.includes('nts')) {
        // NTS search

        searchFlav = 'nts';

        // NOTE: this padding was in the original code, but written in such a way that it was never used.
        //       it doesn't seem to care? E.g. 064D and 64D both hit the NTS entry.
        //       There was an `.equals()` method for comparing two NTS queries, it may have been utilized there.
        //       The equals method wasn't being used either and got removed.
        //
        // front pad 0 if NTS starts with two digits
        // query = isNaN(parseInt(query[2])) ? '0' + query : query;

        cleanedInput = searchTerm.substring(0, 6).toUpperCase();
    } else {
        // just searching on the text input

        cleanedInput = encodeURIComponent(searchTerm.trim());
    }

    return { flav: searchFlav, cleanTerm: cleanedInput, lat: resultLat, lon: resultLon };
}

/**
 * Helper function that filters based on query parameters.
 *
 * @param {Boolean} visibleOnly Apply map extent filters
 * @param {QueryFilters}  queryParams Contains which filter to process
 * @param {Array<SearchResultItem>}   data        An array of results from the query
 */
function filterResults(
    visibleOnly: boolean, // TODO do we need this flag? can we not just use the presence of an extent on the queryParams?
    searchFilter: QueryFilters,
    data: Array<SearchResultItem>
): Array<SearchResultItem> {
    if (visibleOnly && searchFilter.extent) {
        // ensure bbox boundaries are within the current map extent properties
        const extent = searchFilter.extent!;

        // TODO this logic only works if the extent is in latlon. validate we're passing in a smart param
        // TODO this logic forces bbox to be entirely in view. supporting partial match makes more sense i think. maybe center point in extent is easy compromise?
        //      doing center could mean then projecting it and using map's extent, which is more accurate than mapext projected to latlon
        data = data.filter(
            r =>
                r.bbox[0] <= extent.xmax &&
                r.bbox[1] <= extent.ymax &&
                r.bbox[2] >= extent.xmin &&
                r.bbox[3] >= extent.ymin
        );
    }

    // TODO fix
    if (searchFilter.province && searchFilter.province !== '..') {
        data = data.filter(r => r.location.province?.name && r.location.province.name === queryParams.province);
    }

    // TODO source filter here

    return data;
}

/**
 * Runs the query for custom sources
 */
const runCustomSourceQuery = async (queryPayload: QueryPayload, sources: Array<CustomSearchSource>): Promise<void> => {
    // TODO change so it returns the result instead of modifying a global?
    const resultsArrays = await Promise.all(sources.map(src => src.onSearch(queryPayload.query)));
    const customResults = resultsArrays.flat();
    queryPayload.addResult(customResults);
};

/**
 * Runs the query parameters against the location service (addresses, FSA, NTS), resolves with results
 */
const runLocationQuery = async (queryPayload: QueryPayload): Promise<LocationResponseList> => {
    // TODO I suspect this dies and the general query thing just inspects the payload, applies keys. addresses will just be automatic now.
    const [rErr, rRes] = await to(jsonRequest(getUrl(queryPayload, true)) as Promise<LocationResponseList>);

    if (rErr) {
        console.error('Geolocation service failed');
        queryPayload.failedServs.push('geolocation');
        return [];
    } else {
        return rRes;
    }
};

/**
 * Executes a search, collects data from all valid sources, sorts based on rules.
 * Does not filter the result.
 */
export async function searchOrchestrator(
    searchTerm: string,
    gsStore: GeosearchStore,
    serviceSources: Array<SourceKey>
): Promise<QueryResponse> {
    // search term
    // extra sources
    // search url
    // sorting config IF we keep that
    /*
    - regex the input
      - needs disabled types (if we still support)
      - generates a "clean" input, and the regex type we hit (flavour)


    */

    const inspectorResult = inspectSearchTerm(searchTerm, serviceSources);

    const url = gsStore.serviceUrl;
}

/**
 * Runs the geosearch query based on what is on screen, and updates the screen and store as the query runs
 *
 * @param {boolean} forceReRun whether to force the server query (i.e. the typed-in search) to run again
 */
export function runQueryOnUI(gsStore: GeosearchStore, forceReRun?: boolean): void {
    // TODO rename to executeSearch or runSearch or something?? and have name reflect that it updates the ui
    // TODO consider having a way to run the query with passed-in parameter values as overrides to the store values.
    //      different approach is have a generalized version of this, then two other methods that call it,
    //      one that collects data from store and makes the param payload, other accepts param payload.
    //      the store-based one could live in the store. have the other one here for API call useage.
    //      Also may want to separate the "search" and the "show in the UI" functionality.
    //      Would let someone just get geosearch stuff without the UI going ham.
    //      Given all that, probably want this:
    //        a "query payload" with basic filter stuff: term, sources, province, extent
    //            ^ this is term + QueryFilters object
    //        then user can direct-make that payload and run it with no ui
    //        Or this can generate it, then call the same searcher.

    // set loading flag to true and turn off when reach return
    gsStore.loadingResults = true;

    // Replace bad characters with empty string because the default geocratis service
    // returns rubbish results if any of these characters are used, so we ignore them.
    const cleanedSearchVal = gsStore.searchVal.replace(/["!*$+?^{}()|[\]\\]/g, '').trim();
    if (!cleanedSearchVal) {
        gsStore.searchResults = [];
        gsStore.savedResults = [];
        gsStore.loadingResults = false;
    } else {
        // run new query if different search term is entered
        if ((cleanedSearchVal && cleanedSearchVal !== gsStore.lastSearchVal) || forceReRun) {
            GSservice.value.query(`${cleanedSearchVal}*`).then((data: any) => {
                // TODO do we need a "this is actually the most recent search" timestamp thing here?

                gsStore.failedServices = data.failedServs;
                // store data for current search term
                gsStore.lastSearchVal = cleanedSearchVal;
                gsStore.savedResults = data.results;

                // replace old saved results
                const filteredData = filterResults(
                    gsStore.resultsVisible,
                    //@ts-expect-error TODO: explain why this is needed or remove
                    gsStore.queryParams,
                    gsStore.savedResults
                );
                gsStore.searchResults = filteredData || [];
                gsStore.loadingResults = false;
            });
        } else {
            // otherwise no new search term so we only need to filter on query param values
            const filteredData = filterResults(
                gsStore.resultsVisible,
                //@ts-expect-error TODO: explain why this is needed or remove
                gsStore.queryParams,
                gsStore.savedResults
            );
            gsStore.searchResults = filteredData || [];
            gsStore.loadingResults = false;
        }
    }
}
