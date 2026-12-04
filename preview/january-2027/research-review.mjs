import { publicActivity } from "./research-activity.mjs";
import { authorize } from "./worker.mjs";
import { handleJanuary } from "./jan27.mjs";

export async function serveReview(request, env, portrait, pdf) {
  if (!(await authorize(request, env))) {
    return new Response(
      request.method === "HEAD" ? null : "Owner authentication required.",
      {
        status: 403,
        headers: {
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex",
        },
      },
    );
  }
  const activity =
    request.method === "GET" && new URL(request.url).pathname === "/activity/"
      ? await publicActivity()
      : [];
  return handleJanuary(request, portrait, pdf, activity);
}
