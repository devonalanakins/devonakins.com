import { servePrivateBook } from "./private-book.mjs";

export default {
  fetch(request, env, ctx) {
    return servePrivateBook(request, new URL(request.url), env, ctx);
  },
};
