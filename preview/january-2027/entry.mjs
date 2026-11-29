// The deployed data module is the existing approved public AVIF portrait.
import portrait from './portrait.avif';
import {handle} from './worker.mjs';
export default {fetch:(request,env)=>handle(request,env,portrait)};
