# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **TurboRepo monorepo** for experimenting with modern Node.js applications built with **Effect-TS** and shared toolchain architecture. The project demonstrates functional programming patterns, strict TypeScript configurations, and centralized quality tooling across multiple workspaces.

**Current Structure:**
- `apps/` - Applications (Effect Node API servers)
- `packages/` - Shared libraries using Effect-TS
- `toolchain/` - Centralized ESLint, TypeScript, and Vitest configurations

## Essential Commands

### Development Workflow

```bash
# Setup
pnpm install                    # Install all workspace dependencies

# Development (run from app directory)
cd apps/demo-app
pnpm run dev                    # Start Node.js with tsx watch mode and .env file

# Quality Gates (ALWAYS run from monorepo root)
pnpm run -w build              # Build all workspaces via TurboRepo
pnpm run -w test               # Run Vitest across all workspaces
pnpm run -w lint               # ESLint with TypeScript project service
pnpm run -w typecheck          # TypeScript checks across all workspaces
pnpm run -w clean              # Remove .turbo, coverage artifacts
pnpm run -w format             # Format all files with Prettier

# Workspace Generation
turbo gen create-package       # Generate new package with templates
```

### Single Test Execution

For individual workspace testing:
```bash
cd apps/demo-app
pnpm run test                  # Run tests in this workspace only
```

## Architecture Overview

### Monorepo Structure

**Workspace Isolation:**
- PNPM workspaces defined in `pnpm-workspace.yaml` (`apps/*`, `packages/*`, `toolchain/*`)
- Internal dependencies use `workspace:*` protocol for version coherence
- TurboRepo orchestrates builds with dependency graphs (`dependsOn: ["^build"]`)
- Each workspace has standardized scripts: `clean`, `dev`, `lint`, `test`, `typecheck`

**Package Naming Convention:**
- Apps: `@apps/kebab-case-name`
- Packages: `@packages/kebab-case-name`
- Toolchain: `@toolchain/kebab-case-name`

**TurboRepo Task Dependencies (turbo.json:1):**
- `build` depends on upstream builds (`^build`)
- `lint`, `test`, `typecheck` all depend on `build` completing first
- `clean` skips cache for fresh cleanup

### Toolchain Architecture

Centralized configurations provide consistency across workspaces:

**ESLint Configuration (@toolchain/eslint-config):**
- Profile-based exports: `profile/node` and `profile/svelte`
- Composed from modular configs: base, javascript, typescript, vitest, prettier
- TypeScript project service enabled for monorepo performance
- Each workspace extends a profile and sets `tsconfigRootDir: import.meta.dirname`

**TypeScript Configuration (@toolchain/typescript-config):**
- ESNext target with bundler module resolution
- Strict mode enabled with full type safety
- `.js` file extensions required for ESM compliance
- Project service for fast monorepo compilation

**Vitest Configuration (@toolchain/vitest-config):**
- Shared test setup with coverage defaults
- Workspaces merge config using `mergeConfig` pattern

### Effect-TS Pattern

This monorepo uses **Effect-TS** for functional programming patterns. Packages expose domain models and utilities built with Effect's type-safe abstractions.

**Example Integration (apps/demo-app/src/index.ts:1):**
```typescript
import { printToConsole } from '@packages/sample-lib-one'

const main = () => {
  printToConsole('Hello from demo-app!')
}
```

## Production Bundling

### Bundling Strategy

Apps use **tsup** (esbuild-based bundler) for production deployment:

- **Workspace packages** (`@packages/*`) are bundled into apps (they serve raw TypeScript)
- **Node modules** remain external (installed separately in production)
- **Native modules** must be marked as external (cannot be bundled)

### Build and Deployment

```bash
# Build for production (from monorepo root)
pnpm run -w build              # TurboRepo builds all apps

# Build single app (from app directory)
cd apps/demo-app
pnpm run build                 # Creates dist/index.js

# Run production build
pnpm run start                 # Runs: node --enable-source-maps dist/index.js
```

### Configuration (apps/demo-app/tsup.config.ts:1)

```typescript
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],              // ESM only for Node.js v22+
  target: 'node22',             // Modern Node.js features
  platform: 'node',

  // Bundle workspace dependencies
  noExternal: [/^@packages\//],

  // Keep node_modules external
  external: [],                 // Add native modules if needed

  sourcemap: true,              // Production debugging
  clean: true,
  treeshake: true,              // Remove unused code
  keepNames: true,              // Preserve names for Effect-TS
  minify: process.env.NODE_ENV === 'production',
})
```

### External Dependencies

**When to mark dependencies as external:**

```typescript
// tsup.config.ts
export default defineConfig({
  external: [
    'pg-native',         // Native PostgreSQL bindings
    'better-sqlite3',    // Native SQLite
    'sharp',             // Native image processing
    // Add other native modules here
  ],
})
```

**Rules:**
- ✅ Bundle: Workspace packages (`@packages/*`)
- ✅ External: Regular node_modules (installed via package.json)
- ✅ External: Native modules (cannot be bundled)
- ✅ External: Packages with dynamic requires or complex resolution

### Production Deployment Checklist

```bash
# 1. Build the app
pnpm run -w build

# 2. Verify bundle
ls -lh apps/demo-app/dist/     # Check bundle size
node apps/demo-app/dist/index.js  # Test locally

# 3. Deploy artifacts
# - Copy: apps/demo-app/dist/*
# - Copy: apps/demo-app/package.json
# - Copy: apps/demo-app/.env (or use platform env vars)
# - Install production dependencies: pnpm install --prod
# - Run: node --enable-source-maps dist/index.js
```

### Bundle Optimization

**Tree-shaking with Effect-TS:**
```typescript
// ✅ GOOD: Named imports enable tree-shaking
import { Effect, pipe } from 'effect'

// ❌ AVOID: Namespace imports prevent optimization
import * as Effect from 'effect'
```

**Analyzing bundle size:**
```bash
# Check bundle output
cd apps/demo-app
pnpm run build
ls -lh dist/

# Expected: Minified bundle with source maps
# dist/index.js      - Main bundle
# dist/index.js.map  - Source maps
```

**Production vs Development:**
```bash
# Production build (minified)
NODE_ENV=production pnpm run build

# Development build (faster, readable)
pnpm run build
```

### TurboRepo Caching (turbo.json:4)

Build outputs are cached by TurboRepo:

```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".turbo/**"]
    }
  }
}
```

- First build: Full tsup compilation
- Subsequent builds: Cached (instant if no changes)
- Cache invalidation: Automatic on source file changes

## Commit Conventions

**STRICTLY ENFORCED** by commitlint - all commits must follow conventional format:

```bash
# Required format: type(scope): lowercase description
feat(demo-app): add new api endpoint
fix(sample-lib): resolve import path issue
docs: update architecture documentation
build(deps): upgrade effect to 3.18.4

# ❌ WILL FAIL
Add new feature                 # Missing type/scope
Fix: Bug in validation          # Uppercase subject
```

**Allowed types:** feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert

**Commitlint rules (commitlint.config.js:1):**
- Subject MUST be lowercase (`subject-case: [2, 'always', ['lower-case']]`)
- Husky pre-commit hook runs Prettier via lint-staged
- Commit message validation prevents malformed commits

## Development Server Pattern

Apps use Node.js with tsx for TypeScript execution:

```bash
# From app directory (apps/demo-app/package.json:13)
pnpm run dev
# Runs: node --import=tsx --env-file=.env --watch src/index.ts
```

This pattern:
- Imports tsx for TypeScript support via `--import=tsx`
- Loads environment variables from `.env` via `--env-file=.env`
- Enables hot reload with `--watch`

## Quality Gates Strategy

**CRITICAL:** Quality commands MUST be run from monorepo root with `-w` flag:

```bash
# ✅ CORRECT - from monorepo root
pnpm run -w lint
pnpm run -w test
pnpm run -w typecheck

# ❌ INCORRECT - from workspace directory
cd apps/demo-app && pnpm run lint  # Misses TurboRepo orchestration
```

The `-w` flag ensures TurboRepo orchestrates tasks across all workspaces with proper caching and dependency ordering.

## Package Generation

Use Turbo generators to create new packages:

```bash
turbo gen create-package
# Prompts for:
# - package-name (kebab-case)
# - package-description

# Generates in packages/{name}/:
# - src/index.ts
# - package.json (with workspace:* dependencies)
# - tsconfig.json (extends @toolchain/typescript-config)
# - eslint.config.js (extends @toolchain/eslint-config/profile/node)
# - vitest.config.js (merges @toolchain/vitest-config)
```

## Configuration Patterns

### ESLint Setup

Workspaces extend centralized profiles with custom parser options:

```javascript
// apps/demo-app/eslint.config.js:1
import config from '@toolchain/eslint-config/profile/node'

export default [
  ...config,
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
]
```

### Package.json Structure

All workspaces follow this pattern:

```json
{
  "name": "@packages/example",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "clean": "del .turbo coverage",
    "lint": "eslint .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "@toolchain/eslint-config": "workspace:*",
    "@toolchain/typescript-config": "workspace:*",
    "@toolchain/vitest-config": "workspace:*"
  }
}
```

## Dependency Management

**Node.js Version:** `>= 24.11.x < 25.x.x` (enforced in root package.json:31)

**PNPM:** Version `10.20.0` specified in `packageManager` field

**One-Version Enforcement:**
- `pnpm run one-version:check` validates consistent dependency versions across workspaces
- Configured in `one-version.config.json`

**Internal Dependencies:**
- ALWAYS use `workspace:*` protocol
- Example: `"@packages/sample-lib-one": "workspace:*"`

## Common Issues

### Commit Failures

```bash
# Problem: "subject may not be empty [subject-empty]"
git commit -m "update readme"

# Solution: Use conventional commit format
git commit -m "docs: update readme"
```

### Build Orchestration

```bash
# Problem: Tests fail due to missing builds
cd apps/demo-app && pnpm test

# Solution: Run from root with TurboRepo
pnpm run -w test  # TurboRepo handles build dependencies
```

### Import Path Issues

Effect-TS and ESM require `.js` extensions in imports:

```typescript
// ✅ CORRECT
import { something } from './module.js'

// ❌ INCORRECT
import { something } from './module'
```
