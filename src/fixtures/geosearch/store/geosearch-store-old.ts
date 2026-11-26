import { defineStore } from 'pinia';
import { GeoSearchUI } from './geosearch.feature-old';
import { computed, ref } from 'vue';
import type { IProvinceInfo, SearchResultItem } from '../definitions';

export const useGeosearchStoreOld = defineStore('geosearch', () => {
    // NOTE this is just defining the reactive instance of GSUI. The lang gets properly set in .initService()
    const GSservice = ref<GeoSearchUI>(new GeoSearchUI('en', undefined));
    const queryParams = ref<QueryParams>({
        type: '',
        province: '',
        extent: undefined
    });
    const resultsVisible = ref<boolean>(false);
    const searchVal = ref<string>('');
    const searchRegex = ref<string>('');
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
        runQuery(payload.forceReRun);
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
        runQuery(payload.forceReRun);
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
        runQuery();
    }

    /**
     * Toggle map extent filter.
     *
     * @function setMapExtent
     * @param {MapExtent} mapExtent current map extent info
     */
    function setMapExtent(mapExtent: MapExtent): void {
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
        runQuery();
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
        getProvinces,
        getTypes,
        initService,
        runQueryOld,
        setProvince,
        setType,
        setSearchTerm,
        setSearchRegexOld,
        setMapExtent,
        cleanValOld
    };
});
