import { FixtureInstance } from '../../../api/internal';
import { QueryResponse } from '../definitions';
import { SourceKey } from '../dov-tools';
import { Extent } from '../../../geo/api';
interface ExternalQueryFilter {
    extent?: Extent;
    onMap?: boolean;
    sources?: Array<SourceKey>;
}
export declare class GeosearchAPI extends FixtureInstance {
    /**
     * Runs a search independent of what is on the screen (with exception of map extent if that option is activated)
     * @param searchTerm
     * @param filter
     * @returns
     */
    isolatedSearch(searchTerm: string, filter?: ExternalQueryFilter): Promise<QueryResponse>;
}
export {};
