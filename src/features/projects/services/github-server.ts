import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getGitHubContributions, type GitHubContributionsData } from "./github";

const getCachedGitHubContributionsInternal = unstable_cache(
  async (username: string): Promise<GitHubContributionsData | null> => {
    try {
      return await getGitHubContributions(username, false);
    } catch {
      return null;
    }
  },
  ["github-contributions"],
  {
    tags: ["github-contributions"],
    revalidate: 300,
  }
);

/**
 * Request-deduplicated + cross-request cached GitHub contribution telemetry
 * for streaming initialData from Server Components without client fetch waterfalls.
 */
export const getCachedGitHubContributions = cache(
  async (username = "Saswat0602"): Promise<GitHubContributionsData | null> => {
    return getCachedGitHubContributionsInternal(username);
  }
);
