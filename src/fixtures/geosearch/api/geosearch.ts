import { FixtureInstance } from '@/api/internal';

export class GeosearchAPI extends FixtureInstance {
    // method to run search independent
    // takes: query string, any of the filters
    //        OR dont bother with the filters and caller figure it out?
    //        the "on map" filter would be nice to do in ramp. might as well support them all. just a param, fam
    // ---
    // method to run a search and have it update in ramp
    // would just take query string i guess?  leave the other stuff as is.
}
