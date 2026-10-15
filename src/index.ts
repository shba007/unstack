import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { $fetch } from 'ofetch';
import { format, formatDistance, parseISO } from 'date-fns';
import { asciiPrint } from '@shba007/unascii';
import ora from 'ora';
import type { FrameworkName } from './types';
import frameworks from './frameworks.json';

export * from './types';

export function getColor(framework: FrameworkName) {
  return frameworks[framework].color;
}

export async function getImage(framework: FrameworkName) {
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

function getVersion(version: string | undefined, updatedAt: any): string | undefined {
  return version && updatedAt && updatedAt[version]
    ? `${version} (${formatDistance(parseISO(updatedAt[version]), new Date(), {
        addSuffix: true,
      })})`
    : version;
}

export async function getDetails(framework: FrameworkName) {
  const spinner = ora('Loading Details').start(),
    { name, repo, pkg, publishedAt, author, website, initCommend } = frameworks[framework],
    isNpmPkg = !pkg.startsWith('http'),
    [repoRes, releaseRes] = await Promise.all([
      $fetch(`/repos/${repo}`, { baseURL: 'https://ungh.cc' }).catch(() => ({ repo: {} })),
      isNpmPkg
        ? $fetch(`/${pkg}`, { baseURL: 'https://registry.npmjs.org' }).catch(() => ({}))
        : Promise.resolve({}),
    ]);

  spinner.succeed('Loaded Details');
  const details = (repoRes as any).repo ?? repoRes ?? {},
    release = (releaseRes as any) ?? {},
    { description: repoDescription, stars = 0 } = details,
    { description: releaseDescription, time: updatedAt = {} } = release,
    versions = release['dist-tags'] ?? {};

  return {
    author,
    description: repoDescription ?? releaseDescription ?? '',
    github: `https://github.com/${repo}`,
    initCommend,
    name,
    npm: isNpmPkg ? `https://www.npmjs.com/package/${pkg}` : pkg,
    publishedAt: `${format(parseISO(publishedAt), 'dd MMM, yyyy')} (${formatDistance(
      parseISO(publishedAt),
      new Date(),
      {
        addSuffix: true,
      },
    )})`,
    stars,
    version: {
      next:
        versions.next &&
        versions.latest &&
        updatedAt[versions.next] &&
        updatedAt[versions.latest] &&
        new Date(updatedAt[versions.next]).getTime() >
          new Date(updatedAt[versions.latest]).getTime()
          ? getVersion(versions.next, updatedAt)
          : undefined,
      stable: getVersion(versions.latest, updatedAt),
    },
    website,
  };
}