export type PackageRegistry = 'npm' | 'pypi' | 'none';

export interface Framework {
  name: string;
  repo: string;
  pkg: string;
  registry?: PackageRegistry;
  color: string;
  publishedAt: string;
  author: string | string[];
  website: string;
  initCommand: string[];
}

export interface FrameworkDetails {
  author: string | string[];
  description: string;
  github: string;
  initCommand: string[];
  name: string;
  npm: string;
  publishedAt: string;
  stars: number;
  version: {
    next: string | undefined;
    stable: string | undefined;
  };
  website: string;
}

export enum FrameworkName {
  Angular = 'angular',
  React = 'react',
  'Vue.js' = 'vue',
  Svelte = 'svelte',
  Preact = 'preact',
  'Solid.js' = 'solid',
  Remix = 'remix',
  Qwik = 'qwik',
  Lit = 'lit',
  Tini = 'tinijs',
  'Alpine.js' = 'alpine',
  Stencil = 'stencil',
  Mithril = 'mithril',
  Astro = 'astro',
  Vuepress = 'vuepress',
  Vitepress = 'vitepress',
  Docus = 'docus',
  Express = 'express',
  Fastify = 'fastify',
  Koa = 'koa',
  Feathers = 'feathers',
  NestJS = 'nestjs',
  Nitro = 'nitro',
  Analog = 'analog',
  'Next.js' = 'next',
  Gatsby = 'gatsby',
  Nuxt = 'nuxt',
  Gridsome = 'gridsome',
  'Svelte Kit' = 'svelte-kit',
  Ember = 'ember',
  Fresh = 'fresh',
  Redwood = 'redwood',
  Meteor = 'meteor',
  Hydrogen = 'hydrogen',
  AdonisJS = 'adonis',
  Django = 'django',
  Flask = 'flask',
  FastAPI = 'fastapi',
  Python = 'python',
  TypeScript = 'typescript',
  'Tailwind CSS' = 'tailwindcss',
  TensorFlow = 'tensorflow',
  'TensorFlow.js' = 'tensorflowjs',
  Embroider = 'embroider',
  Glimmer = 'glimmer',
}