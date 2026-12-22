import { select } from '@inquirer/prompts';
import { runMain as _runMain, defineCommand } from 'citty';
import { consola } from 'consola';
import chalk from 'chalk';
import ora from 'ora';
import stringWidth from 'string-width';
import wrapAnsi from 'wrap-ansi';

import { description, name, version } from '../package.json';
import { getColor, getDetails, getImage } from '.';
import { FrameworkName } from './types';

const VALID_FRAMEWORKS = new Set<string>(Object.values(FrameworkName));

function camelToSentence(key: string): string {
  const withSpaces = key.replaceAll(/([A-Z])/g, ' $1');
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

function toReadableColor(hex: string): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) {
    return hex;
  }
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  if (luminance < 45) {
    return '#A1A1AA';
  }
  return hex;
}

function formatLabel(key: string, value: unknown): string {
  if (key === 'npm' && typeof value === 'string') {
    if (value.includes('pypi.org')) {
      return 'PyPI';
    }
    if (!value.includes('npmjs.com')) {
      return 'Package';
    }
  }
  return camelToSentence(key);
}

function formatValue(key: string, value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  if (Array.isArray(value)) {
    return key === 'initCommand' ? value.join(' && ') : value.join(', ');
  }
  if (value && typeof value === 'object' && key === 'version') {
    const versionObj = value as { stable?: string; next?: string };
    const parts: string[] = [];
    if (versionObj.stable) {
      parts.push(`stable: ${versionObj.stable}`);
    }
    if (versionObj.next) {
      parts.push(`next: ${versionObj.next}`);
    }
    return parts.length > 0 ? parts.join(' | ') : 'N/A';
  }
  return JSON.stringify(value, undefined, 2);
}

function isPromptExitError(error: unknown): boolean {
  return error instanceof Error && error.name === 'ExitPromptError';
}

export const main = defineCommand({
  args: {
    framework: {
      alias: 'f',
      description: 'Name of the Framework',
      type: 'string',
    },
  },
  meta: {
    description,
    name,
    version,
  },
  async run({ args }) {
    let selected: string;

    if (args.framework !== undefined) {
      selected = args.framework.trim().toLowerCase();
    } else {
      try {
        selected = await select({
          choices: Object.entries(FrameworkName).map(([label, value]) => ({
            name: chalk.hex(toReadableColor(getColor(value)))(label),
            value,
          })),
          message: 'Select framework',
        });
      } catch (error) {
        if (isPromptExitError(error)) {
          return;
        }
        throw error;
      }
    }

    if (!VALID_FRAMEWORKS.has(selected)) {
      consola.error(`Invalid framework: ${args.framework ?? selected}`);
      // eslint-disable-next-line unicorn/no-process-exit
      process.exit(1);
    }

    const framework = selected as FrameworkName;
    const spinner = ora('Loading Details').start();
    let artRaw: string;
    let details: Awaited<ReturnType<typeof getDetails>>;

    try {
      [artRaw, details] = await Promise.all([getImage(framework), getDetails(framework)]);
      spinner.succeed('Loaded Details');
    } catch (error) {
      spinner.fail('Failed to load details');
      throw error;
    }

    const colorize = chalk.hex(toReadableColor(getColor(framework)));
    const artLines = artRaw.split('\n');
    const artWidth =
      artLines.length > 0 ? Math.max(...artLines.map((line) => stringWidth(line))) : 0;

    const rawMeta = Object.entries(details).map(([k, v]) => {
      const label = formatLabel(k, v);
      const valueText = formatValue(k, v);
      return {
        indent: stringWidth(label) + 2,
        text: `${colorize(label)}: ${valueText}`,
      };
    });

    const gutter = '   ';
    const termWidth = process.stdout.columns || 80;
    const metaWidth = Math.max(10, termWidth - artWidth - gutter.length);
    const metaLines = [
      ...Array.from({ length: 4 }).fill(''),
      ...rawMeta.flatMap(({ text, indent }) => {
        const wrapped = wrapAnsi(text, metaWidth, { hard: true }).split('\n');
        return wrapped.map((line, i) => (i === 0 ? line : ' '.repeat(indent) + line));
      }),
    ];

    const total = Math.max(artLines.length, metaLines.length);
    const out: string[] = [];

    for (let i = 0; i < total; i++) {
      const line = artLines[i] || '';
      const padCount = Math.max(0, artWidth - stringWidth(line));
      const left = line + ' '.repeat(padCount);
      const right = metaLines[i] || '';
      out.push(`${left}${gutter}${right}`);
    }

    consola.log(out.join('\n'));
  },
});

export const runMain = () => _runMain(main);