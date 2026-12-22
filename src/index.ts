import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { $fetch } from 'ofetch';
import { format, formatDistance, parseISO } from 'date-fns';
import { asciiPrint } from '@shba007/unascii';
import type { Framework, FrameworkDetails, FrameworkName, PackageRegistry } from './types';
import frameworksData from './frameworks.json';

export * from './types';

const frameworks = frameworksData as Record<string, Framework>;

interface UnghRepoResponse {
  repo?: {
    description?: string;
    stars?: number;
  };
  description?: string;
  stars?: number;
}

interface NpmRegistryResponse {
  description?: string;
  time?: Record<string, string>;
  'dist-tags'?: {
    latest?: string;
    next?: string;
  };
}

interface PyPiReleaseFile {
  upload_time_iso_8601?: string;
}

interface PyPiResponse {
  info?: {
    summary?: string;
    version?: string;
  };
  releases?: Record<string, PyPiReleaseFile[]>;
}

function getFrameworkEntry(framework: FrameworkName): Framework {
  if (!Object.hasOwn(frameworks, framework)) {
    throw new Error(`Invalid framework: ${String(framework)}`);
  }
  return frameworks[framework];
}

function resolveRegistry(entry: Framework): PackageRegistry {
  if (entry.registry) {
    return entry.registry;
  }
  return entry.pkg.startsWith('http') ? 'none' : 'npm';
}

export function getColor(framework: FrameworkName): string {
  return getFrameworkEntry(framework).color;
}

export async function getImage(framework: FrameworkName): Promise<string> {
  getFrameworkEntry(framework);

  let target = `https://raw.githubusercontent.com/shba007/unstack/refs/heads/main/public/logos/${framework}.svg`;

  try {
    const currentDir =
      typeof __dirname !== 'undefined' ? __dirname : dirname(fileURLToPath(import.meta.url));
    const localSvg = resolve(currentDir, '../public/logos', `${framework}.svg`);
    if (existsSync(localSvg)) {
      target = localSvg;
    }
  } catch {
    // fallback to remote target
  }

  const print = await asciiPrint(target, { output: 'console', width: 24, widthSkew: 2 });
  return print.getImage();
}

function getVersion(
  version: string | undefined,
  updatedAt: Record<string, string>
): string | undefined {
  if (!version) {
    return undefined;
  }
  const timestamp = updatedAt[version];
  return timestamp
    ? `${version} (${formatDistance(parseISO(timestamp), new Date(), {
        addSuffix: true,
      })})`
    : version;
}

function extractPyPiTimestamps(
  releases: Record<string, PyPiReleaseFile[]>
): Record<string, string> {
  const timestamps: Record<string, string> = {};
  for (const [ver, files] of Object.entries(releases)) {
    const ts = files[0]?.upload_time_iso_8601;
    if (ts) {
      timestamps[ver] = ts;
    }
  }
  return timestamps;
}

export async function getDetails(framework: FrameworkName): Promise<FrameworkDetails> {
  const entry = getFrameworkEntry(framework);
  const { name, repo, pkg, publishedAt, author, website, initCommand } = entry;
  const registry = resolveRegistry(entry);

  const [repoRes, packageRes] = await Promise.all([
    $fetch<UnghRepoResponse>(`/repos/${repo}`, { baseURL: 'https://ungh.cc' }).catch(
      () => ({}) as UnghRepoResponse
    ),
    registry === 'npm'
      ? $fetch<NpmRegistryResponse>(`/${pkg}`, { baseURL: 'https://registry.npmjs.org' }).catch(
          () => ({}) as NpmRegistryResponse
        )
      : registry === 'pypi'
        ? $fetch<PyPiResponse>(`/${pkg}/json`, { baseURL: 'https://pypi.org/pypi' }).catch(
            () => ({}) as PyPiResponse
          )
        : Promise.resolve({}),
  ]);

  const repoDetails = repoRes.repo ?? repoRes;
  const repoDescription = repoDetails.description;
  const stars = repoDetails.stars ?? 0;

  let releaseDescription: string | undefined;
  let updatedAt: Record<string, string> = {};
  let latestVersion: string | undefined;
  let nextVersion: string | undefined;

  if (registry === 'npm') {
    const npmData = packageRes as NpmRegistryResponse;
    releaseDescription = npmData.description;
    updatedAt = npmData.time ?? {};
    latestVersion = npmData['dist-tags']?.latest;
    nextVersion = npmData['dist-tags']?.next;
  } else if (registry === 'pypi') {
    const pypiData = packageRes as PyPiResponse;
    releaseDescription = pypiData.info?.summary;
    latestVersion = pypiData.info?.version;
    updatedAt = extractPyPiTimestamps(pypiData.releases ?? {});
  }

  const packageUrl =
    registry === 'npm'
      ? `https://www.npmjs.com/package/${pkg}`
      : registry === 'pypi'
        ? `https://pypi.org/project/${pkg}`
        : pkg;

  const hasNewerNext =
    nextVersion &&
    latestVersion &&
    updatedAt[nextVersion] &&
    updatedAt[latestVersion] &&
    new Date(updatedAt[nextVersion]).getTime() > new Date(updatedAt[latestVersion]).getTime();

  return {
    author,
    description: repoDescription ?? releaseDescription ?? '',
    github: `https://github.com/${repo}`,
    initCommand,
    name,
    npm: packageUrl,
    publishedAt: `${format(parseISO(publishedAt), 'dd MMM, yyyy')} (${formatDistance(
      parseISO(publishedAt),
      new Date(),
      {
        addSuffix: true,
      }
    )})`,
    stars,
    version: {
      next: hasNewerNext ? getVersion(nextVersion, updatedAt) : undefined,
      stable: getVersion(latestVersion, updatedAt),
    },
    website,
  };
}