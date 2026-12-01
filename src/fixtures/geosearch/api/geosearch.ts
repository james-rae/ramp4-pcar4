import { FixtureInstance } from '@/api/internal';

export class GeosearchAPI extends FixtureInstance {
    // method to run search independent
    // takes: query string, optional QueryFilters object
    //        OR dont bother with the filters and caller figure it out?
    //        the "on map" filter would be nice to do in ramp. might as well support them all. just a param, fam
    //    1. make internal QueryFilters if passed in is missing.  if passed in has extent, convert to LL if not already (make copy of object)
    //    2. call searchOrchestrator , grabbing the store here (we can see it, pass in the pineapple)
    //    3. call filterResults on the full result.
    //    4. return the filtered payload
    // ---
    // method to run a search and have it update in ramp
    // would just take query string i guess?  leave the other stuff as is.
}
