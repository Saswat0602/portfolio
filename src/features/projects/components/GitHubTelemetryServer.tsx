import { Suspense } from "react";
import { getCachedGitHubContributions } from "../services/github-server";
import { CodebaseLanguageStrip } from "./CodebaseLanguageStrip";
import { GitHubContributionGraph } from "./GitHubContributionGraph";
import {
  CodebaseLanguageStripSkeleton,
  GitHubContributionGraphSkeleton,
} from "./GitHubTelemetrySkeletons";

async function CodebaseLanguageStripLoader() {
  const initialData = await getCachedGitHubContributions();
  return <CodebaseLanguageStrip initialData={initialData} />;
}

async function GitHubContributionGraphLoader() {
  const initialData = await getCachedGitHubContributions();
  return <GitHubContributionGraph initialData={initialData} />;
}

export function ServerCodebaseLanguageStrip() {
  return (
    <Suspense fallback={<CodebaseLanguageStripSkeleton />}>
      <CodebaseLanguageStripLoader />
    </Suspense>
  );
}

export function ServerGitHubContributionGraph() {
  return (
    <Suspense fallback={<GitHubContributionGraphSkeleton />}>
      <GitHubContributionGraphLoader />
    </Suspense>
  );
}
