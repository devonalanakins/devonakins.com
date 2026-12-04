// Only public, default-branch commits in these two owner-approved repositories.
// No credentials, commit messages, emails, avatars or private repository discovery.
const owner = "devonalanakins";
export async function publicActivity(fetcher = fetch) {
  const groups = await Promise.all(
    ["merit", "devonakins.com"].map(async (repo) => {
      try {
        const response = await fetcher(
          `https://api.github.com/repos/${owner}/${repo}/commits?author=${owner}&per_page=3`,
          {
            headers: {
              Accept: "application/vnd.github+json",
              "User-Agent": "DevonAkins-portfolio",
            },
            redirect: "error",
            signal: AbortSignal.timeout(3000),
            cf: {
              cacheEverything: true,
              cacheTtlByStatus: { 200: 900, "400-599": 0 },
            },
          },
        );
        if (!response.ok) return [];
        const commits = await response.json();
        return commits.slice(0, 3).flatMap(({ author, sha, commit }) => {
          const date = commit?.committer?.date;
          if (
            author?.login !== owner ||
            !/^[a-f0-9]{40}$/.test(sha) ||
            !/^\d{4}-\d{2}-\d{2}T[\d:]+Z$/.test(date)
          )
            return [];
          return [{ repo, sha, date }];
        });
      } catch {
        return [];
      }
    }),
  );
  return groups.flat().sort((a, b) => b.date.localeCompare(a.date));
}
