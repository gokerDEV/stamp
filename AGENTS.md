<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->


<!-- BEGIN:typescript-agent-rules -->

# TypeScript Rules

The codebase must remain fully type-safe.

* Never use `any`, implicit `any`, or `as any`.
* Do not use chained casts to bypass type checking.
* Use `unknown` only at untrusted boundaries and narrow it explicitly.
* Define types for models, props, function inputs and outputs, API contracts, events, and messages.
* Prefer discriminated unions and type guards.
* Use `readonly` where mutation is not intended.
* Avoid duplicating shared types.
* Keep third-party types behind project-owned boundaries where practical.

Do not use:

```ts
// @ts-ignore
// @ts-nocheck
```

Use `@ts-expect-error` only for an unavoidable third-party type issue, with a clear explanation.

<!-- END:typescript-agent-rules -->

<!-- BEGIN:biome-agent-rules -->

# Biome Rules

Biome is the source of truth for linting and formatting.

* Do not disable rules to make code pass.
* Do not add broad ignore directives.
* Fix diagnostics instead of suppressing them.
* Do not modify Biome configuration without a project-wide requirement.
* Run the configured Biome checks after implementation.

<!-- END:biome-agent-rules -->

<!-- BEGIN:shadcn-agent-rules -->

# shadcn/ui Rules

* Install UI primitives through the official shadcn CLI.
* Keep generated components unchanged.
* Do not place feature logic or project-specific behavior inside generated UI files.
* Wrap or compose shadcn primitives when customization is required.
* Keep project-owned reusable components separate from generated primitives.

<!-- END:shadcn-agent-rules -->

<!-- BEGIN:component-agent-rules -->

# Component Rules

* Give each component a clear responsibility.
* Keep business and domain logic outside presentation components.
* Prefer composition and explicit props over hidden global state.
* Do not store derived values in React state.
* Use effects only for synchronization with external systems.
* Clean up timers, subscriptions, observers, and event listeners.
* Avoid unnecessary context providers and premature abstractions.

<!-- END:component-agent-rules -->

<!-- BEGIN:architecture-agent-rules -->

# Architecture Rules

* Separate presentation, application, domain, and infrastructure concerns.
* Keep framework-independent logic independent from React and Next.js where practical.
* Isolate third-party libraries behind adapters when their APIs would otherwise spread across the codebase.
* Use project-owned models at module boundaries.
* Avoid circular dependencies and shared mutable state.
* Prefer simple, explicit implementations over premature generalization.

<!-- END:architecture-agent-rules -->

<!-- BEGIN:validation-agent-rules -->

# Validation Rules

Treat all external data as untrusted, including:

* request input,
* uploaded files,
* cookies,
* environment variables,
* browser storage,
* API responses,
* database records,
* worker messages,
* third-party output.

Validate data at the boundary and convert it into project-owned models.

Do not rely on TypeScript alone for runtime validation. Do not inject unsanitized HTML.

<!-- END:validation-agent-rules -->

<!-- BEGIN:error-handling-agent-rules -->

# Error Handling Rules

* Do not silently swallow errors.
* Do not use empty `catch` blocks.
* Do not continue as if an operation succeeded after an error.
* Represent expected failures with typed results or typed errors.
* Preserve the original cause of unexpected errors where possible.
* Show actionable messages to users without exposing secrets, stack traces, or internal details.

<!-- END:error-handling-agent-rules -->

<!-- BEGIN:security-agent-rules -->

# Security Rules

* Enforce authorization on the server.
* Do not treat authentication as authorization.
* Verify ownership and access boundaries for client-provided identifiers.
* Keep secrets and private environment variables server-side.
* Do not log credentials, tokens, sessions, or sensitive data.
* Validate mutations on the server even when validation exists in the client.

<!-- END:security-agent-rules -->

<!-- BEGIN:styling-agent-rules -->

# Styling and Accessibility Rules

* Follow the existing Tailwind CSS and shadcn/ui conventions.
* Do not introduce a parallel design system.
* Prefer semantic HTML.
* Keep interactive controls keyboard accessible.
* Provide labels for inputs and accessible names for icon-only controls.
* Do not rely on color alone to communicate state.
* Preserve focus, disabled, loading, invalid, and error states.
* Respect reduced-motion preferences.

<!-- END:styling-agent-rules -->

<!-- BEGIN:dependency-agent-rules -->

# Dependency Rules

Before adding a dependency, verify:

* compatibility with the installed Next.js version,
* browser and server support,
* maintenance status,
* runtime compatibility,
* and bundle impact.

Do not add a dependency when an existing package or a small local utility is sufficient.

Keep browser-only packages out of server modules. Do not edit installed package files.

<!-- END:dependency-agent-rules -->

<!-- BEGIN:environment-agent-rules -->

# Environment Rules

* Access environment variables through a centralized validated module.
* Do not scatter `process.env` access across the codebase.
* Separate server-only and public variables.
* Never commit real secrets.
* Update the example environment file when variables change.
* Do not use insecure fallback values for required secrets.

<!-- END:environment-agent-rules -->

<!-- BEGIN:testing-agent-rules -->

# Testing Rules

* Test behavior and public contracts rather than private implementation details.
* Keep domain and utility logic independently testable.
* Use typed fixtures.
* Cover validation, transformations, failures, and authorization boundaries where relevant.
* Keep tests deterministic.
* Add regression tests for significant defects.

<!-- END:testing-agent-rules -->

<!-- BEGIN:documentation-agent-rules -->

# Documentation Rules

Update documentation when changing setup, commands, environment variables, architecture, APIs, or deployment behavior.

Comments should explain intent or constraints, not restate the code.

Keep TODOs specific and actionable. Remove outdated comments and documentation.

<!-- END:documentation-agent-rules -->

<!-- BEGIN:completion-agent-rules -->

# Completion Rules

Before considering a task complete:

1. Read the relevant installed Next.js documentation.
2. Run Biome checks.
3. Run TypeScript checks.
4. Run relevant tests.
5. Confirm no diagnostics were ignored or suppressed.
6. Confirm no `any` usage was introduced.
7. Confirm generated shadcn/ui components remain unchanged.
8. Confirm client-only and server-only boundaries are respected.
9. Confirm external data is validated.
10. Update related documentation when required.

<!-- END:completion-agent-rules -->
