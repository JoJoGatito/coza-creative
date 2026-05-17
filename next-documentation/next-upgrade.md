## Next.js Upgrade Plan (13.x → 16.x)

This document describes how to upgrade the current project from Next.js 13.x to a secure 16.x version with minimal risk of breaking existing behavior.

The current architecture is documented in [`site-architecture.md`](next-documantation/site-architecture.md:1), which should be read as the structural reference for this plan.

---

## 1. Current Setup Snapshot

- Framework: Next.js (pages router)
- Global app wrapper: [`pages/_app.js`](pages/_app.js:1)
- Custom document: [`pages/_document.js`](pages/_document.js:1)
- Routing model: file-based routes under `pages/` (e.g. `pages/about-me/index.js` → `/about-me`, `pages/project-single/[slug].js` → `/project-single/:slug`).
- Core dependencies (after upgrade) in [`package.json`](package.json:1):
  - `next`: `16.1.6`
  - `react`: `^18.2.0`
  - `react-dom`: `^18.2.0`
  - `eslint-config-next`: `16.1.6`
  - `sharp`: `^0.34.5` (upgraded from `^0.31.2`)
  - `eslint` in [`devDependencies`](package.json:45): `^10.0.1`

Recently removed (unused, previously vulnerable) UI libraries from [`package.json`](package.json:8):

- `reactjs-countdown`
- `react-animated-css`
- `react-sticky-header`

These were never imported in app code; their removal simplified the dependency graph and eliminated multiple transitive vulnerabilities without changing runtime behavior.

---

## 2. Prerequisites for a Smooth Upgrade

1. **Node.js version**
   - Ensure the runtime (local, CI, and production) uses a Node.js version compatible with Next 16 (typically Node 18+).

2. **Align core dependencies**
   - In [`package.json`](package.json:8):
     - Set `"next"` to a secure 16.x version (e.g. `"16.1.6"`).
     - Ensure `"react"` and `"react-dom"` remain on compatible versions (current `^18.2.0` is acceptable).
     - Upgrade `"eslint-config-next"` to the matching major version (e.g. `^16.x`) so lint tooling stays in sync with Next.

3. **Confirm routing mode**
   - This project uses the **pages router** only; there is no `app/` directory. The upgrade plan keeps it that way for minimal risk.

---

## 3. Pre‑Upgrade Code Review Checklist

Before changing versions, review and, if needed, normalize these key files:

1. **Custom App** – [`pages/_app.js`](pages/_app.js:1)
   - Should follow the standard pattern:
     - Export a `MyApp` component that receives `{ Component, pageProps }`.
     - Renders `<Component {...pageProps} />` within any providers/layout wrappers.
     - Imports global CSS (Bootstrap, SCSS, icon fonts, etc.) exactly once here.
   - Avoid deprecated Next APIs or undocumented router hacks.

2. **Custom Document** – [`pages/_document.js`](pages/_document.js:1)
   - Should extend `Document` and render the standard structure:
     - `<Html>`, `<Head>`, `<body>`, `<Main />`, `<NextScript />`.
   - Remove any legacy code paths that pre-date Next 9+ if present.

3. **Image usage**
   - Components import `next/image` heavily (e.g. [`components/header/Header.js`](components/header/Header.js:1)).
   - All public assets referenced via `next/image` should either:
     - Live under `/public`, or
     - Come from a small, explicit set of trusted remote domains that will be whitelisted in `next.config.js`.

---

## 4. Version Bump Sequence

1. **Edit dependencies** in [`package.json`](package.json:8):
   - Applied changes:
     - `"next": "^13.0.7"` → `"next": "16.1.6"`.
     - `"eslint-config-next": "^13.0.7"` → `"eslint-config-next": "16.1.6"`.
     - Added [`eslint`](package.json:46) under [`devDependencies`](package.json:45) to satisfy newer peer requirements.

2. **Install updated dependencies**

   From the project root:

   ```bash
   npm install
   ```

3. **Static checks**

   - Lint:

     ```bash
     npm run lint
     ```

   - Build:

     ```bash
     npm run build
     ```

   - Fix any new lint or build errors that arise from stricter Next 16 and eslint rules.

### 4.1 Actual Compatibility Fixes Applied During Upgrade

The upgrade surfaced two concrete codebase issues that had to be fixed before [`next build`](package.json:5) would pass:

1. **Missing blog section implementation**
   - [`pages/index.js`](pages/index.js:13) and [`pages/home/index.js`](pages/home/index.js:13) imported [`BlogSection`](components/BlogSection/BlogSection.js:1), but the component file did not exist.
   - A new implementation was added at [`components/BlogSection/BlogSection.js`](components/BlogSection/BlogSection.js:1) using data from [`api/blogs.js`](api/blogs.js:17).

2. **Static image imports incompatible with Next 16/Turbopack**
   - Many files used absolute imports like `from '/public/images/...';`.
   - Under the new build pipeline, these imports were rewritten to relative module imports from [`public`](public) instead.
   - Representative fixes:
     - [`components/about/about.js`](components/about/about.js:2)
     - [`components/header/Header.js`](components/header/Header.js:3)
     - [`components/hero/hero.js`](components/hero/hero.js:3)
     - [`components/hero2/hero2.js`](components/hero2/hero2.js:3)
     - [`components/hero3/hero3.js`](components/hero3/hero3.js:3)
     - [`components/ProjectSectionS2/ProjectSectionS2.js`](components/ProjectSectionS2/ProjectSectionS2.js:5)
     - [`components/TestimonialS2/TestimonialS2.js`](components/TestimonialS2/TestimonialS2.js:3)
     - [`pages/about-me/index.js`](pages/about-me/index.js:8)
     - [`api/project.js`](api/project.js:1)
     - [`api/service.js`](api/service.js:1)
     - [`api/team.js`](api/team.js:1)
     - [`api/blogs.js`](api/blogs.js:2)

After these fixes, the production build completed successfully.

---

## 5. Image & Security‑Related Configuration

To address the classes of vulnerabilities reported for older Next.js versions (SSRF, DoS via image optimizer, etc.), configure images conservatively in `next.config.js`.

1. **Create or update `next.config.js`** (if not present already)

   Example minimal secure configuration:

   ```js
   // next.config.js
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     images: {
       // If all images are local under /public, this can remain empty
       domains: [],
       remotePatterns: [
         // Example of a tightly scoped remote pattern
         // {
         //   protocol: 'https',
         //   hostname: 'example.com',
         //   pathname: '/images/**',
         // },
       ],
     },
   };

   module.exports = nextConfig;
   ```

   Key points:
   - Do **not** use wildcards like `*` for `domains` or overly broad `remotePatterns`.
   - Only add remote hosts actually used by components importing from `next/image`.

2. **Middleware and advanced features**
   - If middleware or server actions are introduced later, follow Next’s guidance on:
     - Validating and normalizing URLs.
     - Avoiding open redirects and SSRF patterns.

---

## 6. Runtime Regression Checklist

After `npm install` and a successful `npm run build`, start the dev server:

```bash
npm run dev
```

Then manually verify the main routes described in [`site-architecture.md`](next-documantation/site-architecture.md:34):

- `/` (home)
- `/home`
- `/resume`
- `/about-me`
- `/services`
- `/portfolio-s2`
- `/pricing`
- `/contact`
- `/project-single/[slug]` via real project links from the portfolio sections
- `/404` by navigating to an invalid URL

During this pass, watch for:

- Build/runtime errors in the terminal.
- Hydration warnings in the browser console.
- Broken images or layout regressions on image-heavy pages.

---

## 7. Deployment & Environment Validation

1. **CI/production build with Next 16**
   - Ensure the CI pipeline runs `npm run build` using the same Node version as production.

2. **Smoke test after deploy**
   - Repeat the route checks above on the deployed environment.
   - Verify that image optimizations are functioning correctly (no 500s on `/_next/image` requests).

3. **Monitoring**
   - Keep an eye on logs for any new errors related to Next internals, image optimization, or request handling.

### 7.1 Current Build Status

- [`npm run build`](package.json:5) now completes successfully on Next 16.1.6.
- Current pages confirmed by the build output:
  - `/`
  - `/404`
  - `/about-me`
  - `/contact`
  - `/home`
  - `/home-2`
  - `/portfolio-s2`
  - `/pricing`
  - `/project-single/[slug]`
  - `/resume`
  - `/services`
  - [`/api/hello`](pages/api/hello.js:1)

- Remaining note from the build:
  - Next 16 warns that it detected multiple lockfiles and inferred the workspace root from another [`package-lock.json`](package-lock.json). This is only a warning, not a blocker, but it can be cleaned up later by either removing the extra lockfile outside the project or adding a dedicated Next config.

---

## 8. Summary

The Next 13 → 16 upgrade has now been completed successfully in this project. The work included:

- Aligning `next`, `react`, `react-dom`, and `eslint-config-next` versions in [`package.json`](package.json:8).
- Adding [`eslint`](package.json:46) as a development dependency to satisfy peer requirements.
- Fixing missing component implementation at [`components/BlogSection/BlogSection.js`](components/BlogSection/BlogSection.js:1).
- Rewriting static image imports across pages, components, and local API data modules to use relative module imports from [`public`](public).
- Running a successful production build with [`npm run build`](package.json:5).

The main remaining follow-up is manual browser regression testing and, optionally, cleanup of the extra lockfile/root warning reported by Next during build.
