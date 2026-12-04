// Local content and print review. Hosted requests enter through research-review.mjs.
import http from "node:http";
import { readFileSync } from "node:fs";
import { handleJanuary } from "../../preview/january-2027/jan27.mjs";
const asset = name => readFileSync(new URL("../../preview/january-2027/" + name, import.meta.url));
const server = http.createServer(async (req, res) => {
  const request = new Request("https://jan27.devonakins.com" + req.url, {method:req.method});
  const response = handleJanuary(request, asset("portrait.webp"), asset("resume.pdf"));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
});
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
