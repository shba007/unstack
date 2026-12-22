import { beforeEach, describe, expect, test, vi } from 'vitest';

const { mockFetch, mockAsciiPrint } = vi.hoisted(() => ({
  mockFetch: vi.fn(),
  mockAsciiPrint: vi.fn(),
}));

vi.mock('ofetch', () => ({
  $fetch: mockFetch,
}));

vi.mock('@shba007/unascii', () => ({
  asciiPrint: mockAsciiPrint,
}));

import { FrameworkName, getColor, getDetails, getImage } from '../src';
import frameworks from '../src/frameworks.json';

describe('unstack', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAsciiPrint.mockResolvedValue({
      getImage: () => 'MOCK_ASCII_ART',
    });
  });

  test('FrameworkName enum and frameworks.json parity', () => {
    const enumValues = Object.values(FrameworkName);
    const jsonKeys = Object.keys(frameworks);
    expect(enumValues.toSorted()).toEqual(jsonKeys.toSorted());
    expect(jsonKeys.length).toBe(45);
  });

  test('every framework has non-empty author, valid hex color, and initCommand', () => {
    for (const [key, entry] of Object.entries(frameworks)) {
      expect(entry.color, `${key} color`).toMatch(/^#[0-9A-F]{6}$/);
      expect(entry.author, `${key} author`).toBeTruthy();
      expect(Array.isArray(entry.initCommand), `${key} initCommand`).toBe(true);
      expect(entry.initCommand.length, `${key} initCommand length`).toBeGreaterThan(0);
    }
  });

  test('getColor returns valid hex color and throws on invalid framework', () => {
    expect(getColor(FrameworkName.React)).toBe('#149ECA');
    expect(getColor(FrameworkName.AdonisJS)).toBe('#5A45FF');
    expect(getColor(FrameworkName.Django)).toBe('#092E20');
    expect(getColor(FrameworkName.FastAPI)).toBe('#009688');
    expect(() => getColor('nonexistent' as FrameworkName)).toThrow(
      'Invalid framework: nonexistent'
    );
  });

  test('getImage resolves ASCII art string and throws on invalid framework', async () => {
    const reactImg = await getImage(FrameworkName.React);
    expect(reactImg).toBe('MOCK_ASCII_ART');
    expect(mockAsciiPrint).toHaveBeenCalledTimes(1);

    await expect(getImage('nonexistent' as FrameworkName)).rejects.toThrow(
      'Invalid framework: nonexistent'
    );
  });

  test('getDetails returns npm package details including newer next version', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url === '/repos/facebook/react') {
        return Promise.resolve({
          repo: {
            description: 'The library for web and native user interfaces.',
            stars: 230000,
          },
        });
      }
      if (url === '/react') {
        return Promise.resolve({
          description: 'React npm description',
          'dist-tags': {
            latest: '19.0.0',
            next: '19.1.0-canary',
          },
          time: {
            '19.0.0': '2025-01-01T00:00:00.000Z',
            '19.1.0-canary': '2025-02-01T00:00:00.000Z',
          },
        });
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    const details = await getDetails(FrameworkName.React);
    expect(details.name).toBe('React');
    expect(details.github).toBe('https://github.com/facebook/react');
    expect(details.npm).toBe('https://www.npmjs.com/package/react');
    expect(details.stars).toBe(230000);
    expect(details.description).toBe('The library for web and native user interfaces.');
    expect(details.initCommand).toEqual(['npm create vite@latest -- --template react']);
    expect(details.version.stable).toContain('19.0.0');
    expect(details.version.next).toContain('19.1.0-canary');
  });

  test('getDetails queries PyPI for Python ecosystem packages', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url === '/repos/fastapi/fastapi') {
        return Promise.resolve({ repo: { description: 'FastAPI framework', stars: 80000 } });
      }
      if (url === '/fastapi/json') {
        return Promise.resolve({
          info: { summary: 'FastAPI PyPI summary', version: '0.115.0' },
          releases: {
            '0.115.0': [{ upload_time_iso_8601: '2024-09-25T10:00:00.000Z' }],
          },
        });
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    const details = await getDetails(FrameworkName.FastAPI);
    expect(details.npm).toBe('https://pypi.org/project/fastapi');
    expect(details.version.stable).toContain('0.115.0');
    expect(details.version.next).toBeUndefined();
  });

  test('getDetails handles non-registry frameworks and API failures gracefully', async () => {
    mockFetch.mockRejectedValue(new Error('Network down'));

    const freshDetails = await getDetails(FrameworkName.Fresh);
    expect(freshDetails.name).toBe('Fresh');
    expect(freshDetails.github).toBe('https://github.com/denoland/fresh');
    expect(freshDetails.npm).toBe('https://fresh.deno.dev');
    expect(freshDetails.stars).toBe(0);
    expect(freshDetails.description).toBe('');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    await expect(getDetails('nonexistent' as FrameworkName)).rejects.toThrow(
      'Invalid framework: nonexistent'
    );
  });
});