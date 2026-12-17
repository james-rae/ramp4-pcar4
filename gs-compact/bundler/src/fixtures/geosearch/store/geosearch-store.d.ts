import { CustomSearchSource, GeoSearchConfig, QueryFilters, SearchResultItem } from '../definitions';
import { ProvCode, ProvinceInfo, SourceInfo, SourceKey } from '../dov-tools';
import { Extent } from '../../../geo/api';
export declare const useGeosearchStore: import('pinia').StoreDefinition<"geosearch", Pick<{
    categorySort: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string[], string[]>;
    customSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[], CustomSearchSource[] | {
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[]>;
    failedService: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filterByExtent: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    gsLang: import('../../../../vue/dist/vue.esm-bundler.js').Ref<"en" | "fr", "en" | "fr">;
    lastSearchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    loadingResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    provinceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<ProvinceInfo[]>;
    queryParams: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }, QueryFilters | {
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }>;
    searchRegex: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    searchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    serviceSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<(".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[], (".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[]>;
    serviceUrl: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    sourceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<SourceInfo[]>;
    unfilteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    abbrToProvince: (provAbbr: ProvCode) => ProvinceInfo;
    clearProvSourceFilters: () => void;
    fsaToProvince: (fsa: string) => ProvinceInfo;
    initService: (lang: string, config?: GeoSearchConfig) => void;
    nameToProvince: (provName: string) => ProvinceInfo;
    setMapExtent: (mapExtent: Extent | undefined) => void;
    setMapExtentCheckbox: (toggleValue: boolean) => void;
    setProvince: (newProvince: ProvCode) => void;
    setSearchTerm: (searchTerm: string) => void;
    setSource: (newSource: SourceKey) => void;
    sourceKeyToName: (sourceKey: SourceKey) => string;
}, "serviceUrl" | "categorySort" | "customSources" | "failedService" | "filterByExtent" | "filteredResults" | "gsLang" | "lastSearchVal" | "loadingResults" | "queryParams" | "searchRegex" | "searchVal" | "serviceSources" | "unfilteredResults">, Pick<{
    categorySort: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string[], string[]>;
    customSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[], CustomSearchSource[] | {
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[]>;
    failedService: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filterByExtent: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    gsLang: import('../../../../vue/dist/vue.esm-bundler.js').Ref<"en" | "fr", "en" | "fr">;
    lastSearchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    loadingResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    provinceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<ProvinceInfo[]>;
    queryParams: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }, QueryFilters | {
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }>;
    searchRegex: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    searchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    serviceSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<(".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[], (".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[]>;
    serviceUrl: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    sourceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<SourceInfo[]>;
    unfilteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    abbrToProvince: (provAbbr: ProvCode) => ProvinceInfo;
    clearProvSourceFilters: () => void;
    fsaToProvince: (fsa: string) => ProvinceInfo;
    initService: (lang: string, config?: GeoSearchConfig) => void;
    nameToProvince: (provName: string) => ProvinceInfo;
    setMapExtent: (mapExtent: Extent | undefined) => void;
    setMapExtentCheckbox: (toggleValue: boolean) => void;
    setProvince: (newProvince: ProvCode) => void;
    setSearchTerm: (searchTerm: string) => void;
    setSource: (newSource: SourceKey) => void;
    sourceKeyToName: (sourceKey: SourceKey) => string;
}, "provinceList" | "sourceList">, Pick<{
    categorySort: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string[], string[]>;
    customSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[], CustomSearchSource[] | {
        catName: string;
        sourceName: string;
        data: {
            name: string;
            bbox: [number, number, number, number];
            prov: ProvCode;
        }[];
        onSearch: (regex: RegExp) => Promise<SearchResultItem[]>;
    }[]>;
    failedService: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filterByExtent: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    filteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    gsLang: import('../../../../vue/dist/vue.esm-bundler.js').Ref<"en" | "fr", "en" | "fr">;
    lastSearchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    loadingResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<boolean, boolean>;
    provinceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<ProvinceInfo[]>;
    queryParams: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }, QueryFilters | {
        source?: SourceKey | undefined;
        province?: ProvCode | undefined;
        extent?: {
            readonly type: import('../../../geo/api').GeometryType;
            readonly flavour: import('../../../geo/api').GeometryFlavour;
            readonly xmin: number;
            readonly ymin: number;
            readonly xmax: number;
            readonly ymax: number;
            center: () => import('../../../geo/api').Point;
            expand: (factor: number) => Extent;
            clone: () => Extent;
            contains: (testPoint: import('../../../geo/api').Point) => boolean;
            toArray: () => Array<Array<number>>;
            toPolygonArray: () => Array<Array<Array<number>>>;
            toPolygon: () => import('../../../geo/api').Polygon;
            isEqual: (e: Extent | undefined) => boolean;
            toESRI: () => import('@arcgis/core/geometry/Extent').default;
            toGeoJSON: () => import('geojson').Polygon;
            sr: {
                wkid: number | undefined;
                latestWkid: number | undefined;
                wkt: string | undefined;
                isEqual: (otherSR: import('../../../geo/api').SpatialReference) => boolean;
                clone: () => import('../../../geo/api').SpatialReference;
                lean: () => object;
                isWebMercator: () => boolean;
                toESRI: () => import('@arcgis/core/geometry/SpatialReference').default;
                toGeoJSON: () => import('geojson').NamedCoordinateReferenceSystem;
            };
            readonly id: string;
            invalid: () => boolean;
        } | undefined;
    }>;
    searchRegex: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    searchVal: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    serviceSources: import('../../../../vue/dist/vue.esm-bundler.js').Ref<(".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[], (".." | "geonames" | "nominatim" | "locate" | "fsa" | "nts" | "latlon")[]>;
    serviceUrl: import('../../../../vue/dist/vue.esm-bundler.js').Ref<string, string>;
    sourceList: import('../../../../vue/dist/vue.esm-bundler.js').ComputedRef<SourceInfo[]>;
    unfilteredResults: import('../../../../vue/dist/vue.esm-bundler.js').Ref<{
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[], SearchResultItem[] | {
        name: string;
        category: string;
        bbox: [number, number, number, number];
        lat: number;
        lon: number;
        flav: import('../definitions').FlavourKey;
        source: SourceKey;
        minorLoc?: string | undefined;
        majorLoc?: string | undefined;
        province?: {
            code: ProvCode;
            name: string;
        } | undefined;
        mOrder: number;
        rOrder: number;
        lOrder: number;
    }[]>;
    abbrToProvince: (provAbbr: ProvCode) => ProvinceInfo;
    clearProvSourceFilters: () => void;
    fsaToProvince: (fsa: string) => ProvinceInfo;
    initService: (lang: string, config?: GeoSearchConfig) => void;
    nameToProvince: (provName: string) => ProvinceInfo;
    setMapExtent: (mapExtent: Extent | undefined) => void;
    setMapExtentCheckbox: (toggleValue: boolean) => void;
    setProvince: (newProvince: ProvCode) => void;
    setSearchTerm: (searchTerm: string) => void;
    setSource: (newSource: SourceKey) => void;
    sourceKeyToName: (sourceKey: SourceKey) => string;
}, "abbrToProvince" | "clearProvSourceFilters" | "fsaToProvince" | "initService" | "nameToProvince" | "setMapExtent" | "setMapExtentCheckbox" | "setProvince" | "setSearchTerm" | "setSource" | "sourceKeyToName">>;
export type GeosearchStore = ReturnType<typeof useGeosearchStore>;
