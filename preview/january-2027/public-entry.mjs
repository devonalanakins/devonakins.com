// Public design review, deliberately separate from protected entry.
import portrait from './portrait.avif';
import {handlePublicReview} from './public-review.mjs';
export default {fetch:(request,env)=>handlePublicReview(request,portrait,env.PREVIEW_HOST)};
