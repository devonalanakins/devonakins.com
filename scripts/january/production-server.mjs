import http from "node:http";
import worker from "../../.release/worker.mjs";
import { Readable } from "node:stream";
const server = http.createServer(async (req, res) => {
  try {
    const response = await worker.fetch(
      new Request("https://devonakins.com" + req.url, {
        method: req.method,
        headers: req.headers,
      }),
      {},
      {},
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500);
    res.end();
  }
});
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
