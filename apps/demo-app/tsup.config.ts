import { defineConfig } from 'tsup'

export default defineConfig({
  // Entry points
  entry: ['src/index.ts'],

  // Output format - ESM only for Node.js v22+
  format: ['esm'],

  // Target modern Node.js (aligns with package.json engines)
  target: 'node22',

  // Platform
  platform: 'node',

  // Use build-specific TypeScript configuration
  tsconfig: './tsconfig.build.json',

  // Bundle workspace dependencies (they serve raw TypeScript)
  noExternal: [
    /^@packages\//,
    // Regex pattern bundles all @packages/* workspace dependencies
    // Add specific packages here if needed, e.g.:
    // '@packages/sample-lib-one',
  ],

  // Keep node_modules external by default
  // Dependencies in package.json are automatically external
  // Explicitly list native modules if needed:
  external: [
    // Example: 'pg-native', 'better-sqlite3'
  ],

  // Enable source maps for production debugging
  sourcemap: true,

  // Clean output directory before build
  clean: true,

  // Output directory
  outDir: 'dist',

  // Generate TypeScript declaration files
  dts: true,

  // Tree shaking (enabled by default with esbuild)
  treeshake: true,

  // Minification for production
  minify: process.env.NODE_ENV === 'production',

  // Disable code splitting for Node.js (not needed for server bundles)
  splitting: false,

  // Preserve function names for Effect-TS debugging
  keepNames: true,

  // Shims for Node.js built-ins (not needed for Node.js target)
  shims: false,
})
