// Only use for explicitly approved public GET paths during live verification.
// Never retry privacy exclusions or authorization failures.
export async function readPublicPage(get, path, {
  attempts = 5,
  delay = () => new Promise(resolve => setTimeout(resolve, 3000)),
  onRetry = () => {},
} = {}) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const response = await get(path);
    if (attempt === attempts || ![404, 502, 503, 504].includes(response.status))
      return response;
    onRetry(path, response.status, attempt);
    await response.body?.cancel();
    await delay();
  }
  throw new Error("Public verification requires at least one attempt");
}
