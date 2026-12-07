// Handles the act of searching for stuff

import type {
    BoundingBox,
    FlavourKey,
    GeoLocatorServiceResult,
    QueryFilters,
    QueryResponse,
    SearchResultItem,
    SearchTermMetadata
} from './definitions';
import type { ProvinceInfo, SourceKey } from './dov-tools';
import type { GeosearchStore } from './store';
import to from 'await-to-js';
import axios from 'redaxios';

/**
 * Runs a url that expects a JSON return value. Returns the result when it arrives
 * @param url
 * @returns
 */
export const jsonRequest = async (url: string): Promise<Array<GeoLocatorServiceResult>> => {
    // TODO does this not exist multiple times in the codebase? Is there an easy way to reuse? Needs to be non-instance lurking method.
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
 * @returns the url
 */
function generateSearchUrl(
    termMetadata: SearchTermMetadata,
    gsStore: GeosearchStore,
    sourceOverride?: Array<SourceKey>
): string {
    const baseUrl = gsStore.serviceUrl;
    const searchFlav = termMetadata.flav;

    const searchTerm: string =
        searchFlav === 'llg' ? `${termMetadata.lat},${termMetadata.lon}` : termMetadata.cleanTerm;

    // if FSA or NTS, we only want those results.
    const fancyKeys =
        searchFlav === 'fsa' || searchFlav === 'nts'
            ? searchFlav
            : (sourceOverride ?? gsStore.serviceSources).join(',');

    return baseUrl + '?q=' + searchTerm + '&lang=' + gsStore.gsLang + '&keys=' + fancyKeys;
}

/**
 * Makes a bbox around a point based lon lat
 *
 * @param lon longitude
 * @param lat latitude
 * @param expand factor (in degrees) to push out each side
 * @returns four number bbox array
 */
const fakeBBox = (lon: number, lat: number, expand: number): BoundingBox => [
    lon - expand,
    lat - expand,
    lon + expand,
    lat + expand
];

/**
 * Create a Search Result Item
 */
export function makeSRI(
    name: string,
    flav: FlavourKey,
    source: SourceKey,
    bbox: BoundingBox,
    category: string,
    rampOrder?: number,
    minorLoc?: string,
    majorLoc?: string,
    prov?: ProvinceInfo
): SearchResultItem {
    return {
        name,
        category,
        bbox,
        flav,
        source,
        minorLoc: minorLoc || '',
        majorLoc: majorLoc || '',
        province: prov,
        rOrder: rampOrder || 0,
        lOrder: 0
    };
}

/**
 * Tests a string against a goal string and returns a levenshtein distance number.
 * The lower the number, the better the match.
 *
 * @param goalText gold standard text we are comparing against. should be provided lowercased
 * @param testText text to evaluate against the goal
 * @returns a weight number
 */
function levenshteinDistance(goalText: string, testText: string): number {
    // sanitize strings
    testText = testText.toLowerCase().trim();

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
 * Sorts the results (and updates the order values on the result array)
 * @param unsortedResults what to sort. wont sort this array, but will modifiy the order properties of array items
 * @param gsStore
 */
function sortResults(
    unsortedResults: Array<SearchResultItem>,
    searchTerm: string,
    gsStore: GeosearchStore
): Array<SearchResultItem> {
    // apply category sorting, if defined
    const categorySorter = gsStore.categorySort;
    const longth = categorySorter.length;

    if (longth) {
        // map category to index
        const indexLookup = new Map<string, number>(categorySorter.map((c, i) => [c, i]));

        unsortedResults.forEach(sri => {
            // only inspect non-special items
            if (sri.rOrder > -1) {
                sri.rOrder = indexLookup.get(sri.category) ?? longth;
            }
        });
    }

    // apply levenshtein sorting
    // TODO should we apply the accent remover? Would need to apply that to every result name as well for valid comparison.
    //      we are already lowercasing so its just the accent encoding that's extra.
    //      as is, will match accent to accent better.
    //      but, if user doesn't type the accent, it will have a poorer match
    const cleanTerm = searchTerm.trim().toLowerCase();

    unsortedResults.forEach(sri => {
        sri.lOrder = levenshteinDistance(cleanTerm, sri.name);
    });

    // sort everything

    const sortedResults = unsortedResults.toSorted((a, b) => {
        const rVal = a.rOrder - b.rOrder;
        if (rVal) {
            // ramp sort values were different, use that
            return rVal;
        } else {
            // ramp sort values were the same, so use levenshtein value
            return a.lOrder - b.lOrder;
        }
    });

    return sortedResults;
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
function inspectSearchTerm(searchTerm: string, serviceSources: Array<SourceKey>): SearchTermMetadata {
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
        // just searching on the text input. encode for web

        cleanedInput = encodeURIComponent(searchTerm.trim());
    }

    return { flav: searchFlav, cleanTerm: cleanedInput, lat: resultLat, lon: resultLon };
}

function convertGLSRtoSRI(glsr: GeoLocatorServiceResult, gsStore: GeosearchStore): SearchResultItem {
    // names can sometimes have extra locations tacked on.
    // TODO might need to parse the weird unicode stuff out of the original name
    //      it might work on its own (browser will auto-parse)
    //      if we need to do it manually, looks like .normalize("NFD") is the call
    const splitName = glsr.name.split(', ');

    // TODO consider if we want to remove the redundant words from addresses.
    //      e.g. turn "City Of Kingston" into "Kingston".
    //      Might want to apply this in the flavour/key block below, as we only want to do this on certain result types.
    //      Alternately, make the targeting more specific:  'City Of ', 'Township Of ', 'Municipality Of '
    //      + french versions, possibly there are more?
    // city.split(' Of ').pop(),

    // TODO sometimes the 3rd name is a province, which we don't want. Have code to hunt and reduce to empty string?
    //      it can also happen in the 2nd name in certain records.
    // TODO we also see some weird results like "Manitoba (Town)", where its combining the province and the category

    let resFlav: FlavourKey = 'nme';
    const srvKey = glsr.key;
    if (srvKey === 'fsa') {
        resFlav = 'fsa';
    } else if (srvKey === 'nts') {
        resFlav = 'nts';
    } else {
        // TODO figure out how 'address' flavour will work with new service.
        //      would this be anything that comes from locate and osm?  if a user wants to block addresses they can remove locate service source?
        //      looking at old version, all it really did was change the category name to `Street Address` / `Adresse Municipale`
        //      there was also filtering out anything from locate that was not a Street. This will now be considered in filterResults()
    }

    return makeSRI(
        splitName[0] || '',
        resFlav,
        glsr.key,
        glsr.bbox || fakeBBox(glsr.lon, glsr.lat, 0.02),
        glsr.category,
        0,
        splitName[1] || '',
        splitName[2] || '',
        gsStore.nameToProvince(glsr.province)
    );
}

/**
 * Modifies a results array to sweeten up special items. Things like: add custom priorities, change ugly category names, add fancy custom results
 *
 * @param notSpecialResults array of results. Array gets modified!
 * @param searchMetadata
 * @param gsStore
 */
function makeSpecialResults(
    notSpecialResults: Array<SearchResultItem>,
    searchMetadata: SearchTermMetadata,
    gsStore: GeosearchStore
): void {
    const flavourFlav = searchMetadata.flav;

    // if lat/lon case, make a custom result for the lat/lon
    if (flavourFlav === 'llg') {
        const fancyLL = makeSRI(
            `${searchMetadata.lat},${searchMetadata.lon}`,
            'llg',
            'latlon',
            fakeBBox(searchMetadata.lon, searchMetadata.lat, 0.015),
            // same string for both langs, nice!
            'Latitude/Longitude',
            -1
        );

        notSpecialResults.push(fancyLL);
    }

    // update the nts & fsa category names. they are not bilingual and not what we want to display
    //      fsa will be "Postal Code" (both langs)
    //      nts will be "NTS Grid 1:250000" (both langs)
    const en = gsStore.gsLang === 'en';
    const fsaCat = en ? 'Forward Sortation Area' : `Région De Tri D'Acheminement`;
    const ntsCat = en ? 'National Topographic System' : 'Système National De Référence Cartographique';

    notSpecialResults.forEach(res => {
        if (res.source === 'fsa') {
            res.category = fsaCat;

            if (flavourFlav === 'fsa') {
                // was an fsa search, prioritize
                res.rOrder = -1;
            }
        } else if (res.source === 'nts') {
            res.category = ntsCat;

            if (flavourFlav === 'nts') {
                // was an nts search, prioritize
                res.rOrder = -1;
            }
        }
    });
}

/**
 * Helper function that filters based on query parameters.
 *
 * @param {Boolean} visibleOnly Apply map extent filters
 * @param {QueryFilters}  queryParams Contains which filter to process
 * @param {Array<SearchResultItem>}   data        An array of results from the query
 */
function filterResults(searchFilter: QueryFilters, data: Array<SearchResultItem>): Array<SearchResultItem> {
    if (searchFilter.extent) {
        // ensure bbox boundaries are within the current map extent properties
        const extent = searchFilter.extent;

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

    if (searchFilter.province && searchFilter.province !== '..') {
        data = data.filter(r => r.province?.code === searchFilter.province);
    }

    // TODO address filter
    //      not sure how we want to proceed with new service
    //      if going by old rules, we would remove any records where source = 'locate' and category != 'Street' or 'Rue'
    //      maybe make this a flag??
    //      suggest for now having all records, see how polluted the results get

    if (searchFilter.source && searchFilter.source !== '..') {
        data = data.filter(r => r.source === searchFilter.source);
    }

    return data;
}

/**
 * Executes a search, collects data from all valid sources, sorts based on rules.
 * Does not filter the result.
 * @param searchTerm what the user typed
 * @param gsStore access to the geosearch store
 * @param sourceOverride allows an API call to use a different set of service sources than what the config dictated
 * @returns
 */
export async function searchOrchestrator(
    searchTerm: string,
    gsStore: GeosearchStore,
    sourceOverride?: Array<SourceKey>
): Promise<QueryResponse> {
    // TODO validate that searchterm is already being trimmed. if not, trim it here

    // check out our search term
    const inspectorResult = inspectSearchTerm(searchTerm, gsStore.serviceSources);

    // hit the service
    const url = generateSearchUrl(inspectorResult, gsStore, sourceOverride);

    // TODO this prob needs an await-to to catch error
    const serverResultRaw = await jsonRequest(url);

    const [rErr, serverResultRaw] = await to(jsonRequest(url));

    if (rErr) {
        console.error('GeoName service targeting Name failed');
        queryPayload.failedServs.push('geoname');
        payload = [];
    } else {
        payload = rRes.items;
    }

    // TODO since the service seems to be flakey on returning sources not in the keys param, may need a redundant
    //      filter here to ensure they get stripped out

    const serverResult = serverResultRaw.map(r => convertGLSRtoSRI(r, gsStore));

    // TODO consider the "fsa special service lookup" here. Check if FSA mode and special service is configured.
    //      alternately, if we think the new service has good enough bbox for fsa, can sunset that lookup

    // hit any custom sources
    // use searchTerm, not cleanTerm, since the clean one is web-encoded
    const customResult = (await Promise.all(gsStore.customSources.map(src => src.onSearch(searchTerm)))).flat();

    const rawTotalResults = serverResult.concat(customResult);

    // insert / adjust any fancy results
    makeSpecialResults(rawTotalResults, inspectorResult, gsStore);

    // sort results
    const sortedResults = sortResults(rawTotalResults, searchTerm, gsStore);

    return {
        results: sortedResults,
        // TODO enhance
        failedServs: []
    };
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
