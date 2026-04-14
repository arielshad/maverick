import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const nextConfig: NextConfig = {
  // Pin turbopack root to the monorepo root so it doesn't infer a wrong
  // workspace root from unrelated lockfiles higher in the filesystem.
  turbopack: {
    root: resolve(import.meta.dirname, '../../..'),
  },

  // Exclude native/DI packages and Node.js builtins from Next.js bundling.
  serverExternalPackages: [
    'tsyringe',
    'reflect-metadata',
    'better-sqlite3',
    'node:os',
    'node:child_process',
    'node:fs',
  ],

  // Enable typed routes (moved from experimental in Next.js 16)
  typedRoutes: true,

  // Configure the output directory
  distDir: '.next',

  // Allow attachment uploads up to 11 MB (10 MB limit + multipart overhead)
  experimental: {
    serverActions: {
      bodySizeLimit: '11mb',
    },
  },
};

export default nextConfig;
