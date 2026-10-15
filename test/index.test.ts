import { describe, expect, test } from 'vitest';
import { getColor, getImage, getDetails, FrameworkName } from '../src';
import frameworks from '../src/frameworks.json';

describe('unstack', () => {
  test('FrameworkName enum and frameworks.json parity', () => {
    const enumValues = Object.values(FrameworkName);
    const jsonKeys = Object.keys(frameworks);
    expect(enumValues.sort()).toEqual(jsonKeys.sort());
    expect(jsonKeys.length).toBe(45);
  });

  test('getColor returns valid hex color', () => {
    expect(getColor(FrameworkName.React)).toBe('#149ECA');
    expect(getColor(FrameworkName.AdonisJS)).toBe('#5A45FF');
    expect(getColor(FrameworkName.Django)).toBe('#092E20');
    expect(getColor(FrameworkName.FastAPI)).toBe('#009688');
  });

  test('getImage resolves ASCII art string', async () => {
    const reactImg = await getImage(FrameworkName.React);
    expect(typeof reactImg).toBe('string');
    expect(reactImg.length).toBeGreaterThan(0);

    const vuepressImg = await getImage(FrameworkName.Vuepress);
    expect(typeof vuepressImg).toBe('string');
    expect(vuepressImg.length).toBeGreaterThan(0);
  });

  test('getDetails loads details with graceful fallback', async () => {
    const details = await getDetails(FrameworkName.React);
    expect(details.name).toBe('React');
    expect(details.github).toBe('https://github.com/facebook/react');
    expect(details.initCommend).toBeDefined();

    // Fresh is a Deno framework without npm package, should resolve gracefully
    const freshDetails = await getDetails(FrameworkName.Fresh);
    expect(freshDetails.name).toBe('Fresh');
    expect(freshDetails.github).toBe('https://github.com/denoland/fresh');
  });
});