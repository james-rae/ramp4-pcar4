import { defineStore } from 'pinia';
import { GeoSearchUI } from './geosearch.feature-old';
import { computed, ref } from 'vue';
import type { CustomSearchSource, MapExtentFilter, QueryFilters, SearchResultItem, SourceKey } from '../definitions';
import type { ProvCode, ProvinceInfo } from '../dov-tools';
import { fsaToProvLookup, provinceData } from '../dov-tools';
import { lowerNoAccent } from '../search-logic';

export const useGeosearchStore = defineStore('geosearch', () => {
    // NOTE this is just defining the reactive instance of GSUI. The lang gets properly set in .initService()
    const GSservice = ref<GeoSearchUI>(new GeoSearchUI('en', undefined));

    // TODO rename to queryFilters
    const queryParams = ref<QueryFilters>({
        // TODO   add source if we have source filter
        province: '..',
        extent: undefined
    });

    /**
     * State of the "results in the map extent" filter check
     */
    const resultsVisible = ref<boolean>(false);

    /**
     * What the user has typed in the search box
     */
    const searchVal = ref<string>('');

    /**
     * searchVal, but with magic regex applied. Used for highlighting the search term in the result list
     */
    const searchRegex = ref<string>('');

    /**
     * Tracks previous search, used to tell if new search is actually different or just whitepace changes / tomfoolery
     */
    const lastSearchVal = ref<string>('');

    /**
     * This represents the active, visible search (typed words and any filters)
     */
    const searchResults = ref<Array<SearchResultItem>>([]);

    /**
     * This is the contents of the last server search result from the current search term.
     * Is used as input for local filters (like bounding box, province, etc) without re-querying the services.
     */
    const savedResults = ref<Array<SearchResultItem>>([]);

    /**
     * When true, shows the loading indicator
     */
    const loadingResults = ref<boolean>(false);
    const failedServices = ref<Array<string>>([]);

    const serviceUrl = ref<string>('');

    /**
     * The server sources we are willing to entertain
     */
    const serviceSources = ref<Array<SourceKey>>([]);

    /**
     * Any registered custom sources
     */
    const customSources = ref<Array<CustomSearchSource>>([]);

    // TODO ideally we wouldn't need this and could just bind to the reactive instance.$i18n.locale.value
    //      It seems stores are not tied to the instance (maybe?), so doing this for now.
    //      If there is a smart way to link it, do so cuz this is a bit silly
    /**
     * The active language.
     */
    const gsLang = ref<'en' | 'fr'>('en');

    const sortyMcGhee = (itemA: ProvinceInfo | CategoryInfo, itemB: ProvinceInfo | CategoryInfo): number =>
        itemA.name.localeCompare(itemB.name, undefined, { sensitivity: 'case' });

    /**
     * Returns the list of province abbr/name objects in the active language, sorted by name
     */
    const provinceList = computed<Array<ProvinceInfo>>(() => provinceData[gsLang.value].toSorted(sortyMcGhee));

    /**
     * Returns the list of category abbr/name objects in the active language, sorted by name
     */
    const categoryList = computed<Array<CategoryInfo>>(() => categoryData[gsLang.value].toSorted(sortyMcGhee));

    /**
     * Returns the list of category abbr/name objects in the active language, sorted by name, with banned categories
     * stripped.
     */
    // TODO if we implement filtered/excluded categories, add in the exclude parameter.
    //      prob best way is to make it a reactive array here, initialize in initService(), then pass in here.
    //      if we drop the filtering, this can be deleted
    const filteredCategoryList = computed<Array<CategoryInfo>>(() => filterValidCategories(categoryList.value));

    function initService(lang: string, config: any) {
        gsLang.value = lang as 'en' | 'fr';
        // TODO solidify the name, add to schema as optional
        // TODO add some logic to add the trailing `/` if its missing.
        serviceUrl.value = config.serviceUrl || 'https://geolocator.api.geo.ca/';

        // TODO solidify the name, add to schema as optional
        // TODO decide what we want as default.  Add OSM?
        serviceSources.value = config.serviceSources ?? ['latlon', 'fsa', 'nts', 'geonames', 'locate'];

        // TODO i dont like this here. should be in some config setup module.
        // TODO make a type for the config??
        if (config?.customSources?.length) {
            // for every custom source category, check if we have that category registered for
            // the current language. if not, add it to our list.
            const catDataLangList = categoryData[gsLang.value];
            config.customSources.forEach((src: any) => {
                if (!catDataLangList.some(t => t.code === src.code)) {
                    catDataLangList.push({
                        code: src.code,
                        name: src.catName
                    });
                }
            });

            customSources.value = config.customSources.map(src => ({
                // TODO move this to the config parser, or the API.
                //      yeah lets have a register source thing on the API.
                //      our config parser needs to grab the instanced store and scope it for the onSearch.
                //      nah nah nah lets just do this in the store initService.  we can reference local store things from there.

                ...src,
                onSearch: async (searchTerm: string): Promise<SearchResultItem[]> => {
                    const data: Array<any> = (src as any).data ?? [];

                    // the main searcher is encoding the search term for web requests. Since we are now searching plain text, reverse.
                    const cleanedTerm = decodeURIComponent(lowerNoAccent(searchTerm)).replace('*', '');
                    return data
                        .filter(item => item.name.toLowerCase().includes(cleanedTerm))
                        .map<SearchResultItem>(item => ({
                            name: item.name,
                            type: src.catName,
                            bbox: item.bbox,
                            flav: 'nme',
                            location: {
                                province: this.config.provinces.abbrToProvince(item.prov),
                                city: item.city
                            },
                            order: sortOrder.indexOf(src.code) >= 0 ? sortOrder.indexOf(src.code) : sortOrder.length
                        }));
                }
            }));
        }

        GSservice.value = new GeoSearchUI(lang, config);
    }

    /**
     * Update province filter value.
     *
     * @function setProvince
     * @param   {object}   payload an object with two properties - province (the province to set) and
     * forceReRun (whether to force the query to run again)
     */
    function setProvince(payload: { province?: string; forceReRun?: boolean }): void {
        queryParams.value.province = typeof payload.province === 'undefined' ? '' : payload.province;
        // run query after province filter changes
        runQueryOnUI(payload.forceReRun);
    }

    /**
     * Update type filter value.
     *
     * @function setType
     * @param   {object}    payload   an object with two properties - type (the type to set) and
     * forceReRun (whether to force the query to run again)
     */
    function setType(payload: { type?: string; forceReRun?: boolean }): void {
        queryParams.value.type = typeof payload.type === 'undefined' ? '' : payload.type;
        // run query after type filter changes
        runQueryOnUI(payload.forceReRun);
    }

    /**
     * Update current search val and last search val.
     *
     * @function setSearchTerm
     * @param   {string}    searchTerm  current geosearch search value term
     */
    function setSearchTerm(searchTerm: string): void {
        lastSearchVal.value = searchVal.value.replace(/["!*$+?^{}()|[\]\\]/g, '').trim();
        searchVal.value = searchTerm;
        // run query after search term changes
        runQueryOnUI();
    }

    // TODO rename to setMapExtentFilter
    /**
     * Toggle map extent filter.
     *
     * @function setMapExtent
     * @param {MapExtentFilter} mapExtent current map extent info
     */
    function setMapExtent(mapExtent: MapExtentFilter): void {
        // if results should be filtered by current map view
        if (mapExtent.visible !== undefined) {
            resultsVisible.value = mapExtent.visible;
        }
        // re-project current extent object with lat/lon WKID number
        // NOTE: after removal of geoapi, the projection code is now accessed via the instance api.
        //       since no one could answer if we are allowed to reference the api in the store, we instead
        //       have the caller pre-project to lat long and add a rule that only lat long extents
        //       can be provided to the store.

        if (mapExtent.extent.sr.wkid !== 4326) {
            throw new Error('an extent that was not projected to wkid 4326 was passed to the geosearch store');
        }
        queryParams.value.extent = mapExtent.extent;
        // run query after toggling map extent filters
        runQueryOnUI();
    }

    /**
     * Update the regex that search result items use for determining what to highlight
     * (accounting for character accents).
     *
     * @param {string} searchTerm current geosearch search value term
     */
    function setSearchRegex(searchTerm: string): void {
        // TODO look into how this gets called. If we always set the term and the regex at the same time,
        //      then stop with this atomic setter stuff

        searchRegex.value = makeSearchHighlightRegex(searchTerm);
    }

    /**
     * Get the province information for a province name
     * @param provName the name in the active language
     */
    function nameToProvince(provName: string): ProvinceInfo {
        // TODO find where we're actually using this.
        return provinceData[gsLang.value].find(pvi => pvi.name === provName)!;
    }

    /**
     * Get the province information for a province abbreviation
     * @param provAbbr the prov abbreviation
     */
    function abbrToProvince(provAbbr: ProvCode): ProvinceInfo {
        return provinceData[gsLang.value].find(pvi => pvi.code === provAbbr)!;
    }

    /**
     * Get the province information belonging to an FSA
     * @param fsa three-char FSA
     */
    function fsaToProvince(fsa: string): ProvinceInfo {
        let provCode: ProvCode;

        const fancyFSA = fsa.toUpperCase();
        const firstLetter = fancyFSA.substring(0, 1);
        if (firstLetter === 'X') {
            // NTW & NV share the X. no easy way to derive but there are only 6 so hardcoding.
            if (fancyFSA === 'X0A' || fancyFSA === 'X0B' || fancyFSA === 'X0C') {
                provCode = 'NU';
            } else {
                provCode = 'NT';
            }
        } else {
            provCode = fsaToProvLookup[firstLetter];
        }

        return abbrToProvince(provCode);
    }

    return {
        GSservice,
        queryParams,
        resultsVisible,
        searchVal,
        searchRegex,
        lastSearchVal,
        searchResults,
        savedResults,
        loadingResults,
        failedServices,
        provinceList,
        categoryList,
        filteredCategoryList,
        customSources,
        gsLang,
        serviceUrl,
        serviceSources,
        abbrToProvince,
        fsaToProvince,
        initService,
        nameToProvince,
        setProvince,
        setType,
        setSearchTerm,
        setSearchRegex,
        setMapExtent
    };
});

export type GeosearchStore = ReturnType<typeof useGeosearchStore>;
