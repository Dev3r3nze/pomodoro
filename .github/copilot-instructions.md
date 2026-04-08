# Workspace Guidelines

## Scope
These instructions apply to all work in this repository.
Use this as the default standard for structure, naming, and Supabase/RLS decisions.

## Decision Order
Always reason in this order:
1. Business outcome
2. User flow and UX
3. Architecture and data model
4. Implementation details

## Architecture Baseline
- Prefer simple, modular architecture over complex abstractions.
- Organize by feature/domain first, then by technical layer when needed.
- Keep domain logic separate from UI rendering and data access.
- Avoid introducing heavy frameworks or patterns unless there is a clear operational benefit.
- For new modules, include a short README with purpose, boundaries, and dependencies.

## Naming Conventions
- Database tables and columns: snake_case.
- JS/TS variables and functions: camelCase.
- Component/types/classes: PascalCase.
- Environment variables: UPPER_SNAKE_CASE.
- Files:
  - domain and utility modules: kebab-case.
  - React components: PascalCase files.
  - Avoid ambiguous names like helpers.js or utils2.ts.

## Supabase and Multi-tenant Rules
- Design as multi-tenant by default.
- Every tenant-scoped table must include tenant identifier and user ownership fields where applicable.
- Never rely on client-side filtering for isolation.
- Enforce tenant isolation with RLS policies in Supabase.
- Follow deny-by-default for RLS, then add explicit allow policies.
- Validate role and ownership in policies; do not only check authentication.
- Keep schema and policy changes in versioned migrations.

## RLS Checklist (Required)
For every new table or policy change:
1. Confirm tenant boundary and ownership model.
2. Add SELECT/INSERT/UPDATE/DELETE policies explicitly.
3. Test with at least:
   - owner user
   - same-tenant non-owner (if applicable)
   - different-tenant user
   - unauthenticated access
4. Document policy intent in migration comments or adjacent docs.

## Delivery and Quality
- Always align implementation with current sprint scope. Do not expand scope implicitly.
- If dependency/API behavior may have changed, verify official docs first.
- Prefer incremental changes with clear validation over large rewrites.
- Include acceptance criteria and manual QA steps in significant changes.

## Operational Readiness
- Favor solutions that reduce support burden and manual operations.
- Keep onboarding, legal, and documentation requirements visible from early phases.
- Prefer transfer-friendly code and docs so another team can maintain the product.
- For critical flows, include monitoring hooks or logging to facilitate debugging in production.