# Project architecture

- Use the existing shared logo-loading hook and LogoImage for logo screens so fetching, versioning, retries and loading states stay consistent.
- Run focused React regression tests with Vitest, jsdom and Testing Library using vitest.config.ts; mock network data to keep tests isolated from live Lovable Cloud.
