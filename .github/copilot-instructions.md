# Copilot Instructions for G4 Playground Monorepo

## Project Objective & Context

This is a **G4 playground monorepo** implementing **AI-powered flight shopping interfaces** with **functional domain-driven design**. The project explores modern web development patterns including:

- **Effect-TS Schema-based domain modeling** for aviation/airline entities with pure functional validation
- **Agentic AI interfaces** using Vercel AI SDK with structured tool responses and streaming UIs
- **Modern SvelteKit 5 patterns** with runes, type-safe props, and component architecture  
- **TurboRepo monorepo orchestration** with shared toolchain and workspace isolation

The `flight-shop` package demonstrates **functional domain objects** (airport codes, airline designators, booking timestamps) using Effect-TS TaggedClass patterns, while the `agentic-ai-example-app` showcases **conversational AI interfaces** with tool-based interactions and real-time streaming responses.

**Core Technical Areas:**
- Functional domain modeling with built-in validation and auto-normalization
- AI tool integration with Zod schemas and domain entity validation
- Modern SvelteKit 5 development with proper TypeScript patterns
- Monorepo quality gates with strict linting and performance optimization

## Architecture Overview

This is a **TurboRepo monorepo** with strict workspace separation and shared toolchain architecture:
- `apps/` - SvelteKit 5 applications with AI integration patterns and modern runes
- `packages/` - Effect-TS domain libraries with functional modeling and ui-lib-svelte components
- `toolchain/` - Centralized configs (ESLint profiles, TypeScript project service, Vitest)

### Workspace Isolation & Dependencies
- Internal dependencies use `workspace:*` protocol in package.json for version coherence
- Each workspace implements standardized scripts: `clean`, `lint`, `test`, `typecheck`
- TurboRepo orchestrates with dependency graphs (`dependsOn: ["^build"]`) and caching
- Quality gates run from monorepo root with `-w` flag for proper orchestration

### Current Workspace Structure
```
apps/
├── agentic-ai-example-app/     # SvelteKit 5 app with AI SDK integration
packages/
├── flight-shop/                # Effect-TS domain entities for aviation
├── ui-lib-svelte/             # Shared Svelte component library with Tailwind
toolchain/
├── eslint-config/             # Profile-based ESLint configurations
├── typescript-config/         # Base TypeScript configurations  
├── vitest-config/             # Shared test configurations
```

## Core Patterns & Conventions

### Domain Modeling (Effect-TS Schema Pattern)
All domain entities follow this **validated value object pattern**:
```typescript
export class AirportCode extends Schema.TaggedClass<AirportCode>()(
  'AirportCode', {
    value: Schema.Uppercase.pipe(
      Schema.pattern(/^[A-Z]{3}$/, {
        message: () => 'Airport code must be three uppercase letters (e.g., JFK, LAX, LHR).',
      }),
    ),
  }
) {
  constructor(props: { value: string }) {
    super({ value: props.value.toUpperCase() })
  }
}
```
**Key principles:**
- Auto-uppercase normalization in constructor
- Built-in validation with custom error messages  
- Examples: `AirportCode` (3 letters), `AirlineDesignator` (2 chars), `BookingDateTime` (DateTimeZoned)

### Package Structure Convention
```
packages/domain-name/
├── src/
│   ├── index.ts          # exports: export * as Domain from './domain/index.js'
│   └── domain/
│       ├── index.ts      # barrel exports all entities
│       └── entity.ts     # individual TaggedClass definitions
```

### AI Integration Architecture
**SvelteKit 5 + Vercel AI SDK pattern:**
- API routes in `src/routes/api/chat/+server.ts` with proper tool definitions
- Tools defined with Zod input schemas and Effect-TS domain validation
- Svelte 5 with `$state` runes and `@ai-sdk/svelte` integration
- Stream responses: `streamText().toUIMessageStreamResponse()`

### SvelteKit 5 Patterns
- Use `$state()` for reactive state, not legacy stores
- Props with destructuring: `const { children }: LayoutProps = $props()`
- Tool responses rendered with typed conditionals: `part.type === 'tool-weather'`
- Form handling with proper TypeScript event typing

## Essential Commands & Workflow

### Development Lifecycle
```bash
# Setup & dependency management
pnpm install                    # Install all workspace dependencies
turbo gen create-package        # Generate new package with templates

# Development workflow (run from app directory)
pnpm run dev                    # Start SvelteKit dev server with HMR

# Quality gates (run from monorepo root)
pnpm run -w build              # Build all workspaces (respects TurboRepo deps)
pnpm run -w test               # Vitest with coverage enabled
pnpm run -w lint               # ESLint with TypeScript project service
pnpm run -w typecheck          # TypeScript checks across all workspaces
pnpm run -w clean              # Remove .turbo, coverage, .svelte-kit artifacts
```

### Code Quality Pipeline
- **Pre-commit:** Husky + lint-staged formats all files with Prettier
- **Commit validation:** Commitlint enforces conventional commits (will reject malformed messages)
- **Dependency pinning:** one-version ensures consistent versions across workspaces

### Critical Workflow Notes
- **ALWAYS** run quality gates from monorepo root: `pnpm run -w [command]`
- **Development servers** run from app directories: `cd apps/agentic-ai-example-app && pnpm run dev`
- **Commit messages** MUST follow `type(scope): description` format (enforced)
- **Internal dependencies** MUST use `workspace:*` protocol

## Configuration Architecture

### Shared Toolchain Pattern
Centralized configs in `toolchain/` with **profile-based composition**:
- `@toolchain/eslint-config` exports profiles: `node-profile.js`, `svelte-profile.js`
- `@toolchain/typescript-config` has base + framework-specific configs
- `@toolchain/vitest-config` provides coverage defaults, `mergeConfig` pattern

### ESLint Configuration Strategy
**Strict TypeScript rules with project service:**
- `@typescript-eslint/explicit-function-return-type` with `allowExpressions`
- `@typescript-eslint/consistent-type-imports` with inline style preference
- Custom unused vars pattern: `^_` prefix for ignored parameters
- Svelte support via `extraFileExtensions: ['.svelte']` and project service
- Profile-based configs: `node-profile.js`, `svelte-profile.js` for workspace-specific rules

### TypeScript Configuration
- **Target:** ESNext with bundler module resolution and strict mode enabled
- **Strictness:** Full strict mode with `exactOptionalPropertyTypes: true` for runtime safety
- **Extensions:** `.js` imports required for ESM compliance
- **Project service:** Enabled for monorepo performance with automatic tsconfig detection
- **Compilation:** Incremental disabled for clean builds, experimental decorators for Effect-TS

## Package Naming & Structure

### Naming Convention
- Apps: `@apps/kebab-case-name`
- Packages: `@packages/kebab-case-name`
- Toolchain: `@toolchain/kebab-case-name`

### Generated Package Template
```json
{
  "name": "@packages/new-package",
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "devDependencies": {
    "@toolchain/eslint-config": "workspace:*",
    "@toolchain/typescript-config": "workspace:*", 
    "@toolchain/vitest-config": "workspace:*"
  }
}
```

## Dependencies & Tooling

- **Node.js**: Version `>= 22.18.x < 23.x.x` (enforced in package.json engines)
- **PNPM**: Workspace manager with `workspace:*` internal dependencies and version coherence
- **TurboRepo**: Task orchestration with caching, dependency graphs, and parallel execution
- **Effect-TS**: Functional programming library for domain modeling with Schema validation
- **SvelteKit 5**: Web framework with file-based routing and modern runes state management
- **Vercel AI SDK**: Streaming AI interfaces with tool integration and typed responses
- **Vitest**: Test runner with V8 coverage provider and global test utilities
- **TypeScript**: ESNext target with project service for fast monorepo compilation

## Commit Conventions

Follow **Conventional Commits** with lowercase subjects (ENFORCED by commitlint):
```bash
# ✅ CORRECT: Type + scope + lowercase description
feat(flight-shop): add airport code validation
fix(agentic-ai): handle empty tool responses
docs: update copilot instructions
build(deps): upgrade effect to 3.17.7

# ❌ INCORRECT: Will fail commitlint validation
copilot instruction and role prompt    # Missing type/scope
Add new feature                        # Missing type, uppercase
Fix: Bug in validation                 # Uppercase subject
```

**Required format:** `type(scope): lowercase description`
**Supported types:** feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
**Common scopes:** Package names (flight-shop, agentic-ai), functional areas (toolchain, deps)

## Critical Integration Points

### AI Tool Development
- **Schema validation:** Use Zod for tool input schemas in AI endpoints
- **Domain integration:** Use Effect-TS entities for business logic validation
- **Streaming:** All AI responses use `streamText().toUIMessageStreamResponse()`
- **Tool rendering:** Svelte conditionals based on `part.type === 'tool-name'`
- **Environment:** OpenAI API key via `$env/dynamic/private`

### Build System Orchestration
- **Dependency graph:** TurboRepo tasks respect `dependsOn: ["^build"]`
- **Caching strategy:** Build artifacts cached, clean tasks skip cache
- **Test configuration:** Vitest runs after build, includes coverage
- **Type checking:** Runs after build, uses project service for speed

### Domain Modeling Constraints
- **Validation timing:** Schema validation in TaggedClass constructor
- **Normalization:** Always normalize input (e.g., `.toUpperCase()`)
- **Error messages:** Custom validation messages for business rules
- **Export pattern:** Namespace exports via `export * as Domain from './domain/index.js'`

## Common Issues & Solutions

### Commit Failures
```bash
# Problem: "subject may not be empty [subject-empty]"
git commit -m "add new feature"

# Solution: Use conventional commit format
git commit -m "feat(scope): add new feature"
```

### Build/Test Issues
```bash
# Problem: Commands fail when run from wrong directory
cd apps/agentic-ai-example-app && pnpm run test  # Wrong

# Solution: Use TurboRepo orchestration from root
pnpm run -w test  # Correct
```

## Reference Implementation Examples

### Domain Layer Pattern
```typescript
// packages/flight-shop/src/domain/airport-code.ts
export class AirportCode extends Schema.TaggedClass<AirportCode>()(
  'AirportCode', {
    value: Schema.Uppercase.pipe(
      Schema.pattern(/^[A-Z]{3}$/, {
        message: () => 'Airport code must be three uppercase letters (e.g., JFK, LAX, LHR).',
      }),
    ),
  }
) {
  constructor(props: { value: string }) {
    super({ value: props.value.toUpperCase() })
  }
}
```

### AI Tool Integration Pattern
```typescript
// apps/agentic-ai-example-app/src/routes/api/chat/+server.ts
const flightSearchTool = tool({
  description: 'Search flights between airports using IATA codes',
  inputSchema: z.object({
    origin: z.string().length(3).transform(v => v.toUpperCase())
      .describe('Origin airport IATA code (e.g., LAX, JFK)'),
    destination: z.string().length(3).transform(v => v.toUpperCase())
      .describe('Destination airport IATA code (e.g., LAX, JFK)')
  }),
  execute: async ({ origin, destination }) => {
    const originAirport = new AirportCode({ value: origin })
    const destAirport = new AirportCode({ value: destination })
    return await searchFlights(originAirport, destAirport)
  }
})
```

### SvelteKit 5 Component Pattern
```svelte
<!-- Modern SvelteKit 5 with proper typing -->
<script lang="ts">
  import { Chat } from '@ai-sdk/svelte'
  import type { LayoutProps } from './$types.js'
  
  let input = $state('')
  const { children }: LayoutProps = $props()
  
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault()
    void chat.sendMessage({ text: input })
    input = ''
  }
</script>
```

### Monorepo Package Structure
```
packages/flight-shop/
├── src/
│   ├── index.ts              # export * as Domain from './domain/index.js'
│   └── domain/
│       ├── index.ts          # barrel exports
│       ├── airport-code.ts   # TaggedClass domain entities
│       ├── airline-designator.ts
│       └── booking-date-time.ts
├── package.json              # workspace:* dependencies
├── tsconfig.json             # extends @toolchain/typescript-config
├── eslint.config.js          # extends @toolchain/eslint-config/profile/node
└── vitest.config.js          # merges @toolchain/vitest-config
```
