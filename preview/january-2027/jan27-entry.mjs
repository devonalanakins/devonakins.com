// Deploy with portfolio.mjs, jan27.mjs, and the approved public WebP portrait as portrait.webp (data module).
import portrait from './portrait.webp';
import {handleJanuary} from './jan27.mjs';
export default {fetch:request=>handleJanuary(request,portrait)};
