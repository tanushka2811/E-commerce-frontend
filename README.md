# FORM / 01 storefront

Use Node 22 from this folder. Install with npm ci and start Next.js with npm run dev. Open [the storefront](http://localhost:3000).

The homepage works independently. For [development inventory](http://localhost:3000/dev/catalogue) also start the sibling backend in its own terminal. The server reads API_PORT (default 4000) from .env.local or the environment. Keep database settings in backend only.

Run npm run check for lint, type checking, smoke tests and a production build. Run npm start after building. With both dev servers running, npm run test:browser checks the storefront and inventory using Edge. Set BROWSER_CHANNEL=chrome for Chrome.

## Campaign preview

Open /demo for the client presentation. It is a public, noindex page with nine sample looks defined in app/demo/samples.tsx. It never requests customer, inventory or catalogue data. Prices and size choices are examples. The live homepage at / continues to read the published API. Both routes use local editorial images. See PHOTOGRAPHY.md for sources.

Use the frontend folder as the Vercel project root with the Next.js preset. Set NEXT_PUBLIC_API_ORIGIN to the public HTTPS Express origin without /v1 or a trailing slash before building. Include the deployed frontend origin in the backend WEB_ORIGINS list. Set SITE_URL to the canonical storefront origin for canonical and share metadata, or use VERCEL_PROJECT_PRODUCTION_URL. No database credentials belong here.

Run npm run check. With the server running, set WEB_PORT to the actual port and run npm run test:showcase, npm run test:browser and npm run test:phase2 in a separate terminal. The last two require the Phase 2 API and fixtures.
