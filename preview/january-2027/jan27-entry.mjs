import portrait from "./portrait.webp";
import pdf from "./resume.pdf";
import { serveReview } from "./research-review.mjs";

export default {
  fetch: (request, env) => serveReview(request, env, portrait, pdf),
};
