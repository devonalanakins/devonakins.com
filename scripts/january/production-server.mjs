// Test the packaged release in local workerd with the same HTTPS behavior as the apex.
// No remote bindings, custom domains or persistent production credentials are used.
import net from "node:net";
import { mkdir, open, readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { localWorkerRequest } from "../local-worker-request.mjs";

const release = JSON.parse(await readFile(".release/release.json", "utf8"));
const directory = resolve(".artifacts/computational-runtime");
await mkdir(directory, { recursive: true });
const socket = net.createServer();
await new Promise((resolve) => socket.listen(0, "127.0.0.1", resolve));
const port = socket.address().port;
await new Promise((resolve) => socket.close(resolve));
const config = {
  name: "computational-local-review",
  main: resolve(".release/worker.mjs"),
  compatibility_date: "2026-10-29",
  workers_dev: false,
};
const filename = directory + "/config.json";
await writeFile(filename, JSON.stringify(config));
const log = await open(directory + "/workerd.log", "w");
const child = spawn(
  "npx",
  [
    "--yes",
    "wrangler@4.158.0",
    "dev",
    "--local",
    "--config",
    filename,
    "--ip",
    "127.0.0.1",
    "--port",
    String(port),
    "--local-protocol=https",
  ],
  {
    stdio: ["ignore", log.fd, log.fd],
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
  },
);
await log.close();
const origin = "https://127.0.0.1:" + port;
let ready = false;
for (let i = 0; i < 150; i++) {
  if (child.exitCode !== null)
    throw Error("Local workerd exited. See " + directory + "/workerd.log");
  try {
    const response = await localWorkerRequest(origin, "/_health");
    const health = await response.json();
    if (health.variant === release.variant && health.commit === release.commit) {
      ready = true;
      break;
    }
  } catch {}
  await new Promise((resolve) => setTimeout(resolve, 400));
}
if (!ready)
  throw Error(
    "Local workerd failed readiness. See " + directory + "/workerd.log",
  );
console.log(port);
