declare const provCodes: readonly ["..", "AB", "BC", "IW", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "UF", "YT"];
export type ProvCode = (typeof provCodes)[number];
export declare const fsaToProvLookup: {
    [key: string]: ProvCode;
};
/**
 * Source of the result. Matches the keys param values on the geolocator api, except for 'latlon'.
 * Note that custom sources can add more keys (happens at runtime, no typecheck)
 */
declare const sourceKeys: readonly ["..", "geonames", "nominatim", "locate", "fsa", "nts", "latlon"];
export type SourceKey = (typeof sourceKeys)[number];
export interface ProvinceInfo {
    /**
     * code string
     */
    code: ProvCode;
    /**
     * Full name
     */
    name: string;
}
export interface SourceInfo {
    /**
     * code string (key)
     */
    code: SourceKey;
    /**
     * Full name
     */
    name: string;
}
/**
 * A structure for storing two variants of the same thing, one for each language
 */
interface LangLookup<T> {
    en: T;
    fr: T;
}
export declare const provinceData: LangLookup<Array<ProvinceInfo>>;
export declare const sourceNameData: LangLookup<Array<SourceInfo>>;
export {};
