# Project architecture

- Use the existing shared logo-loading hook and LogoImage for logo screens so fetching, versioning, retries and loading states stay consistent.
- Run focused React regression tests with Vitest, jsdom and Testing Library using vitest.config.ts; mock network data to keep tests isolated from live Lovable Cloud.
- The web app runs on TanStack Start: pages are file routes in src/routes with page components in src/pages, and server-side logic is a server function in src/lib/*.functions.ts, so one deploy serves both and the mobile app can share the backend.
- Existing react-router-style navigation imports come from @/lib/router-compat, because bare-string navigate() on the native TanStack import is a silent no-op.
- The phone app lives in expo/ (Expo Router, NativeWind) and reads data only through zod-declared operations in src/routes/api/public/ via the generated expo/lib/api.gen.ts, so installed builds keep working when tables change.
- Native-only packages in expo/ (ads, speech to text) load through their expo/lib/ wrapper with a .web.ts twin where the package cannot bundle for the browser, so Quick view keeps building.
