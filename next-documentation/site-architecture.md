## Site Architecture & Navigation Design

This document describes the structure of the site and how pages connect to each other in the current Next.js application after the dead-link cleanup and the generated bento-portfolio migration.

---

## 1. Technology, Routing Model & Dependency Overview

- Framework: Next.js (pages router)
- Global app wrapper: `pages/_app.js`
- Routing mechanism:
  - File-based routes under `pages/`
  - Static routes from folder names, e.g.:
    - `pages/index.js` → `/`
    - `pages/about-me/index.js` → `/about-me`
    - `pages/contact/index.js` → `/contact`
  - Dynamic routes from bracket notation, e.g.:
    - `pages/project-single/[slug].js` → `/project-single/:slug`

### 1.1 Runtime vs. Tooling Dependencies

The project uses a set of runtime UI and tooling dependencies defined in [`package.json`](package.json). As part of security hardening, the following changes have been made:

- **Removed unused UI libraries** (previously installed but not imported anywhere in the app code):
  - `reactjs-countdown`
  - `react-animated-css`
  - `react-sticky-header`

  These were only referenced in documentation and dependency metadata and did not participate in the rendered component tree. Removing them simplifies the dependency graph and eliminates several transitive vulnerabilities (old Babel/json5/fbjs chains) without affecting site behavior.

- **Upgraded image processing dependency**:
  - `sharp` was bumped from `^0.31.2` to `^0.34.5`.

  The application does not import `sharp` directly; it is used internally by Next.js for image optimization in conjunction with `next/image`. This upgrade keeps image optimization secure while remaining compatible with the current Next.js version.

Portfolio build-time behavior:

- Portfolio media now lives under [`public/portfolio`](public/portfolio).
  - This includes both client/project folders and portfolio-facing illustration collections that should appear alongside commissioned work.
  - The active portfolio buildout now uses 13 real portfolio entries sourced from local folders and metadata instead of stub content.
  - Current migrated company/work folders include [`public/portfolio/77media-usa-safesport`](public/portfolio/77media-usa-safesport), [`public/portfolio/amtab`](public/portfolio/amtab), [`public/portfolio/blackcat-bazzar`](public/portfolio/blackcat-bazzar), [`public/portfolio/brownwood`](public/portfolio/brownwood), [`public/portfolio/freelance-projects`](public/portfolio/freelance-projects), [`public/portfolio/haus-muerte`](public/portfolio/haus-muerte), [`public/portfolio/iupui`](public/portfolio/iupui), [`public/portfolio/rainbow-muerte-brand`](public/portfolio/rainbow-muerte-brand), [`public/portfolio/scea`](public/portfolio/scea), [`public/portfolio/soco-harm-reduction-association`](public/portfolio/soco-harm-reduction-association), [`public/portfolio/southern-colorado-fashion-show`](public/portfolio/southern-colorado-fashion-show), [`public/portfolio/sunstone-inclusivity-network`](public/portfolio/sunstone-inclusivity-network), [`public/portfolio/synergy`](public/portfolio/synergy), and [`public/portfolio/illustrations`](public/portfolio/illustrations).
- Non-portfolio personal site imagery such as profile photos should live under [`public/images/profile`](public/images/profile).
- Editable project content lives in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json) and is the source of truth for project text, ordering, surface flags, and optional share links.
- [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs) now supports real asset folders without requiring every file to be renamed to strict `cover.*`, `thumb.*`, and `detail-##.*` conventions.
- When explicit convention-based filenames exist, they still take precedence over heuristic fallback selection.
- Generated metadata artifacts are written to [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json) and [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json).
- [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs) runs through [`portfolio:generate`](package.json:9) and is wired into both [`predev`](package.json:5) and [`prebuild`](package.json:7).
- Runtime portfolio consumers read normalized data through [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js) and [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js).
- [`api/project.js`](api/project.js:1) remains as a compatibility shim for older template-only components that still expect the legacy array shape.
- Placeholder assets formerly used for testing under [`public/portfolio/test-project`](public/portfolio/test-project) have been removed.

Global behavior in `_app.js`:

- Imports global CSS (Bootstrap, Swiper, Slick carousel, custom SCSS, icon fonts).
- Wraps all pages in a single React tree via the custom `MyApp` component.
- Sets a default `<title>` for all pages.
- Renders a global `<ToastContainer />` so any page/component can trigger notifications.

Implications:

- Visual and behavioral consistency across all pages is driven centrally by `MyApp`.
- Page components focus only on page-specific content and layout, not global scaffolding.

---

## 2. High-Level Page Map

From the current `pages/` directory the active routes are:

**Top-level routes**

- `/` → Main home page (dark theme landing)
- `/home` → Alternate home variant
- `/resume` → Resume page
- `/about-me` → Personal “About Me” page
- `/contact` → Contact page
- `/portfolio-s2` → Portfolio listing variant (v2)
- `/pricing` → Pricing page
- `/project-single/[slug]` → Project detail page (dynamic per project)
- `/services` → Services overview
- `/404` → Custom not-found page

**API routes**

- `/api/hello` → Example API endpoint (stub/demo)

**Error handling**

- Any non-matching route typically renders the custom 404 page via Next.js, using `pages/404/index.js`.

**Removed / no longer active routes**

- `/home-2` was removed because it duplicated the resume experience.
- The following routes are not implemented in the current app and should not be referenced from navigation:
  - `/portfolio`
  - `/portfolio-s3`
  - `/about-us`
  - `/team`
  - `/team-single/:slug`
  - `/service-single/:slug`

---

## 3. Global Layout & Shared Components

### 3.1 Core Layout via `_app.js`

`pages/_app.js` is responsible for:

- Including global stylesheets and fonts:
  - Bootstrap
  - Swiper
  - Slick carousel
  - Icon sets (Flaticon, Font Awesome, Themify)
  - Project SCSS theme
- Injecting a global `<Head>` with the default title:
  - "Coza Creative | CozaCreative.com"
- Rendering each route’s React component:
  - `<Component {...pageProps} />`
- Rendering notifications globally:
  - `<ToastContainer />`

### 3.2 Shared UI Components (`components/`)

The site uses a consistent set of components from the `components/` directory:

- **Headers**
  - `components/header/Header` – main header/navigation
  - `components/Header2/Header2` – alternate header style
  - Additional navbar variants (`header3`, `header4`)
  - Both desktop headers expose a reduced `_home` submenu with live links only: `/home` and `/resume`.
  - Both desktop headers expose a reduced `_pages` submenu with live links only: `/about-me`, `/services`, and `/pricing`.
  - The `_portfolio` item now links directly to `/portfolio-s2` instead of opening deprecated portfolio variants.

- **Footers**
  - `components/footer/Footer` – standard footer
  - `components/footer2/Footer2` – alternative footer
  - The standard footer quick links now point to `/home`, `/about-me`, and `/portfolio-s2`.

- **Structural**
  - `components/pagetitle/PageTitle` – page hero/breadcrumb bar
  - `components/scrollbar/scrollbar` – back-to-top / scroll helper

- **Sections** (reused across multiple pages)
  - Hero sections: `hero`, `hero2`, `hero3`
  - Services: `ServiceSection`, `ServiceSectionS2`, `ExprienceService`
  - Active portfolio/project surfaces:
    - [`components/ProjectSection/ProjectSection.js`](components/ProjectSection/ProjectSection.js:1) – homepage featured projects from normalized portfolio data
    - [`components/ProjectSectionS2/ProjectSectionS2.js`](components/ProjectSectionS2/ProjectSectionS2.js:1) – resume-page masonry project block now backed by normalized portfolio data
    - [`components/portfolio/PortfolioBentoGrid.js`](components/portfolio/PortfolioBentoGrid.js:1) and [`components/portfolio/PortfolioCard.js`](components/portfolio/PortfolioCard.js:1) – generated bento listing UI for [`/portfolio-s2`](pages/portfolio-s2/index.js:1)
  - Legacy template-only portfolio sections still present in the repository but not part of the active route flow:
    - [`components/ProjectSectionS3/ProjectSectionS3.js`](components/ProjectSectionS3/ProjectSectionS3.js:1)
    - [`components/ProjectSectionS4/ProjectSectionS4.js`](components/ProjectSectionS4/ProjectSectionS4.js:1)
    - [`components/ProjectSectionS5/ProjectSectionS5.js`](components/ProjectSectionS5/ProjectSectionS5.js:1)
  - Testimonials: `Testimonial`, `TestimonialS2`
  - Partners: `PartnerSection`
  - Team: `TeamSection`, `TeamSectionS2`
  - Video: `VideoSection`, `VideoSectionS2`
  - Portfolio/timeline blocks: `EventSection`, `EventSectionS2`
  - Misc: `FunFact`, `SkillSection`, `NewsLatter`, `ContactArea`

**Current navigation policy:**

- Global navigation should only surface implemented routes.
- Deprecated template/demo links have been removed from desktop navigation, mobile navigation, and footer shortcuts.
- Team and service cards now render as informational content unless a live detail page exists.

**Pattern:**

Most pages follow this structure:

1. Header (one of the header variants)
2. Optional `PageTitle` bar (title + breadcrumb)
3. Page-specific content sections composed from `components/`
4. Footer
5. Scrollbar/back-to-top control

This ensures a consistent chrome (header/footer/scrollbar) around varying page bodies.

### 3.3 Shared portfolio data flow

The active portfolio experience now follows a generated-data pipeline instead of hand-maintained static image imports:

1. Authors place portfolio-facing media in [`public/portfolio`](public/portfolio), including standard project folders and illustration collections meant to be browsed as portfolio work.
2. Authors edit project content in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json), which now contains the real portfolio inventory used by the live site.
3. [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs) scans folders, reads dimensions with `sharp`, prefers explicit `cover.*`, `thumb.*`, and `detail-##.*` files when present, and otherwise falls back to heuristic cover/thumb/gallery selection for irregular real-world folders.
4. Runtime UI surfaces consume normalized records through [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js) and [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js).
5. The following active surfaces now share the same normalized data source:
   - [`components/ProjectSection/ProjectSection.js`](components/ProjectSection/ProjectSection.js:1)
   - [`components/ProjectSectionS2/ProjectSectionS2.js`](components/ProjectSectionS2/ProjectSectionS2.js:1)
   - [`components/header/Header.js`](components/header/Header.js:1)
   - [`components/footer/Footer.js`](components/footer/Footer.js:1)
   - [`components/EventSection/EventSection.js`](components/EventSection/EventSection.js:1)
   - [`pages/portfolio-s2/index.js`](pages/portfolio-s2/index.js:1)
   - [`pages/project-single/[slug].js`](pages/project-single/[slug].js:1)

Older template-only components that still import the compatibility adapter in [`api/project.js`](api/project.js:1) are retained only for non-active template variants and do not drive the main site navigation.

Supporting asset rule:

- Profile/headshot assets used by biography-oriented pages remain general site images under [`public/images/profile`](public/images/profile).
- Illustration work intended for client browsing belongs with the rest of the portfolio inventory under [`public/portfolio`](public/portfolio).
- The current portfolio inventory includes company/client collections and freelance work folders such as [`public/portfolio/amtab`](public/portfolio/amtab), [`public/portfolio/77media-usa-safesport`](public/portfolio/77media-usa-safesport), and [`public/portfolio/soco-harm-reduction-association`](public/portfolio/soco-harm-reduction-association), plus the illustration collection in [`public/portfolio/illustrations`](public/portfolio/illustrations), with no remaining placeholder test folder.

---

## 4. Home Page (`/`) Structure & Connections

**Route:** `/`

**Implementation:** `pages/index.js` (HomePage component)

**Structure:**

- Root wrapper: `<Fragment>`
- Containing `<div className="dark-page">`
  - `Header` – site-wide navigation and branding
  - `Hero` – primary marketing hero
  - `ServiceSection` – summary of services
  - `MarqueeSection` – scrolling marquee (logos/taglines)
  - `ProjectSection` – featured projects
  - `PartnerSection` – partner/client logos
  - `CreativeService` – extended service promotion
  - `TeamSection` – team members
  - `VideoSection` – promo/intro video
  - `EventSection` – latest projects list sourced from the normalized portfolio accessor layer
  - `Footer2` – footer variant for home
  - `Scrollbar` – scroll-to-top behavior

**Current note:**

- The legacy scrolling client testimonial/review carousel component is no longer rendered on the active home layouts at [`pages/index.js`](pages/index.js:1) and [`pages/home/index.js`](pages/home/index.js:1).
- The hero section no longer renders the “Read case study” CTA button; the primary home hero in [`components/hero/hero.js`](components/hero/hero.js:1) is now informational only.

**Navigation connections:**

- **From header:**
  - `/` → Home
  - `/about-me` → About Me
  - `/services` → Services
  - `/portfolio-s2` → Portfolio/Projects
  - `/pricing` → Pricing
  - `/contact` → Contact

- **From sections:**
  - Service-related CTAs → `/services`
  - Project cards → project detail pages (`/project-single/:slug`)
  - Latest projects list (`EventSection`) → project detail pages (`/project-single/:slug`)

The home page is the primary entry point and funnels users into:

- Services overview
- Project detail flows
- Contact flow (via header/footer links and CTA buttons)
- About page and team/info sections

---

## 5. About Me Page (`/about-me`)

**Route:** `/about-me`

**Implementation:** `pages/about-me/index.js` (AboutMePage component)

**Layout:**

1. `Header2` (with `header-style-3` class) – alternate header style
2. `PageTitle` – `pageTitle="About me"`, `pagesub="about"`
3. Main section `.about-page` with two columns:
   - **Left column:**
     - Bio:
       - Name: "Coza"
       - Role: "UX/ UI Designer"
       - Long descriptive paragraph
     - Event/Award timelines (`.event-section`):
       - Awards list including icons and dates
       - Events list (e.g. CES 2021)
     - Services list (`.service-section-s2`):
       - Renders first two items from `api/service`
       - Each shows icon, title, short description
       - Titles are now plain text rather than links because no live service detail route exists
   - **Right column:**
     - Static image (`about.png`) – likely profile image
4. `Footer` – standard footer
5. `Scrollbar`

**Connections & flows:**

- From header navigation:
  - Same global destinations as other pages (`/`, `/services`, `/portfolio-s2`, `/pricing`, `/contact`, etc.).
- From `PageTitle` breadcrumb:
  - Link back to `/` (home) and possibly other parents.
- From services list:
  - Service items are informational only and do not link to detail pages.

Role in the overall structure:

- `/about-me` is a deep-dive profile page for the primary person/brand.
- It supports the main marketing funnel via header/footer links without depending on removed service-detail routes.

---

## 6. Contact Page (`/contact`)

**Route:** `/contact`

**Implementation:** `pages/contact/index.js` (ContactPage component)

**Layout:**

1. `Header2` – alternate header style
2. `PageTitle` – `pageTitle="Contact Us"`, `pagesub="contact"`
3. `ContactArea` – office information and contact form (the previous embedded map section has been removed)
4. `Footer`
5. `Scrollbar`

**Behavior & connections:**

- `ContactArea` likely submits to an API route (e.g. `/api/contact`) or external service.
- On success or failure, user feedback can be given via toast notifications (global `ToastContainer` from `_app.js`).
- Header/Footer links allow navigation back to `/`, `/services`, `/portfolio-s2`, `/pricing`, `/about-me`, etc.

**Current content notes:**

- The page no longer includes an embedded Google Map.
- The primary focus is now direct inquiry via office contact details and the form.

Role:

- `/contact` is the primary conversion endpoint for business inquiries, project requests, and general questions.

---

## 7. Portfolio & Project Detail Pages

### 7.1 Portfolio Listing (`/portfolio-s2`)

**Route:** `/portfolio-s2`

**Implementation:** `pages/portfolio-s2/index.js`

**Current structure:**

- Header (likely `Header2` or another header variant)
- `PageTitle` labeled “Portfolio” or similar
- Generated portfolio listing powered by [`components/portfolio/PortfolioBentoGrid.js`](components/portfolio/PortfolioBentoGrid.js:1)
- Footer + Scrollbar

**Data model:**

- Listing data is read through [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js:1) with the `portfolio` surface.
- Card media uses generated image metadata from [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json).
- Card spans are driven by generated layout fields derived from cover-image aspect ratios.

**Connections:**

- Project cards link to the project detail route `/project-single/:slug`.
- Serves as a hub for exploring all showcased work.
- This is the only active portfolio listing route; older template variants such as `/portfolio` and `/portfolio-s3` are not in use.

### 7.2 Project Detail (`/project-single/[slug]`)

**Route pattern:** `/project-single/:slug`

**Implementation:** `pages/project-single/[slug].js`

**Behavior:**

- For each project slug, Next.js renders a detail page from normalized generated portfolio data.
- Typical layout:
  - Header + `PageTitle` (with project name)
  - Project hero image sourced from the first gallery image or cover image
  - Structured metadata such as client, designer, category, and services
  - Generated gallery rendered from the project image manifest only when additional images remain after hero selection
  - Related projects selected from normalized portfolio records using shared category/tag affinity
  - Empty share links are suppressed so placeholder `/` values do not render
  - Missing or invalid slugs fall back to a safe not-found state with a return link to [`/portfolio-s2`](pages/portfolio-s2/index.js:1)
  - Footer + Scrollbar

**Data source:**

- Slug resolution uses [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js:1).
- Related projects are selected from [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js:1).
- All media references ultimately resolve to local assets in [`public/portfolio`](public/portfolio).

**Connections:**

- Inbound:
  - From `/portfolio-s2` project cards
  - From home page `ProjectSection`
- Outbound:
  - Back to `/portfolio-s2`
  - To `/services` and `/contact` via CTAs (e.g. “Start a similar project”)

---

## 8. Services Pages

### 8.1 Services Overview (`/services`)

**Route:** `/services`

**Implementation:** `pages/services/index.js`

**Expected layout:**

- Header + `PageTitle` (“Services”)
- Combination of:
  - `ServiceSection` or `ServiceSectionS2`
  - Possibly `ExprienceService`, `FunFact`, `SkillSection`, etc.
- Footer + Scrollbar

**Connections:**

- Inbound:
  - From main navigation on all pages
  - From home page CTAs in hero/sections
- Outbound:
  - To `/contact` (request a quote, start project)
  - Back into the broader marketing flow through global navigation

### 8.2 Service Detail Routes

There is currently no implemented `pages/service-single/[slug].js` route in the app.

- Earlier template code referenced service detail URLs, but those links have been removed from active UI components.

**Current behavior:**

- Service cards on the home, about, and services pages are informational only.
- Primary onward navigation from service-related sections now goes to `/services` or `/contact`, depending on the CTA.

**Documentation note:**

- If service detail pages are added later, navigation and this document should be updated together.

---

## 9. Pricing Page (`/pricing`)

**Route:** `/pricing`

**Implementation:** `pages/pricing/index.js`

**Expected content:**

- Header + `PageTitle` (“Pricing”)
- One or more `Pricing` components from `components/Pricing`:
  - Plan tables, tiers, pricing cards
- Prominent CTAs leading to `/contact` for sign-ups or custom quotes
- Footer + Scrollbar

**Connections:**

- Inbound from:
  - Main navigation
  - Services and home CTAs
- Outbound:
  - To `/contact` as the primary post-pricing conversion step

---

## 10. Additional Home Variants (`/home`, `/resume`)

**Routes:**

- `/home` → `pages/home/index.js`
- `/resume` → `pages/resume/index.js`

**Purpose:**

- Provide alternative landing page layouts using different hero styles, section combinations, or ordering.
- Useful for targeted campaigns, theme variants, or A/B testing.

**Connections:**

- Typically share the same navigation targets as `/`:
  - `/about-me`, `/services`, `/portfolio-s2`, `/pricing`, `/contact`.

**Portfolio content note:**

- [`pages/resume/index.js`](pages/resume/index.js:1) still includes [`components/ProjectSectionS2/ProjectSectionS2.js`](components/ProjectSectionS2/ProjectSectionS2.js:1), but that section now reads from the same normalized portfolio accessor layer as the rest of the active site.
- This keeps `/resume` aligned with the generated portfolio workflow rather than a separate hand-maintained project dataset.

**Cleanup note:**

- The legacy duplicate route `/home-2` has been removed from the codebase.

---

## 11. 404 Page (`/404`)

**Route:** `/404`

**Implementation:** `pages/404/index.js`

**Behavior:**

- Used by Next.js to render a custom 404 when:
  - A route does not exist.
  - A dynamic route (e.g. `/project-single/:slug`) fails to resolve a valid resource.

**Connections:**

- Inbound from any invalid path.
- Outbound with clear links (typically) back to:
  - `/` (home)
  - Possibly `/contact` or other high-level pages.

Role:

- Maintains a branded experience even when users encounter broken links or typos.

---

## 12. API & Integration Points

### 12.1 Example API Route

- `/api/hello` implemented in `pages/api/hello.js`.
- Currently a stub/example endpoint; real-world usage would add more endpoints such as:
  - `/api/contact` for contact form submission
  - `/api/subscribe` for newsletter sign-ups

### 12.2 Frontend–Backend Flow (Potential)

- **Contact form:**
  - `ContactArea` posts to an API route or external service.
  - Displays success/error feedback via toast notifications.
  - Newsletter sign-up is no longer supported in the frontend.

### 12.3 Build-time portfolio generation

- The portfolio system is not CMS-backed and does not fetch runtime content from an external API.
- Instead, portfolio data is prepared before dev/build using [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs:1).
- This script produces the normalized project records used by the homepage, listing page, header/footer thumbnails, and project detail route.
- Regenerate derived data manually with `node scripts/generate-portfolio-manifest.mjs`, or let [`predev`](package.json:5) and [`prebuild`](package.json:7) run it automatically.
- The current portfolio dataset and build flow were validated successfully with `node scripts/generate-portfolio-manifest.mjs` and `npm run build`.
- Because generation runs in [`predev`](package.json:5) and [`prebuild`](package.json:7), local development and production builds stay aligned with the same portfolio dataset.

---

## 13. Navigation Graph (Conceptual Overview)

High-level navigation relationships:

- `/` (Home)
  - → `/home` (alternate home layout)
  - → `/resume` (resume-style landing)
  - → `/about-me`
  - → `/services`
  - → `/portfolio-s2`
  - → `/pricing`
  - → `/contact`
  - → `/project-single/:slug` (from featured projects)

- `/about-me`
  - → `/contact` (header/footer)
  - → `/` (breadcrumb, header/footer)

- `/services`
  - → `/contact` (request quote)
  - → `/` (header/footer)

- `/portfolio-s2`
  - → `/project-single/:slug` (project cards)
  - → `/contact` (CTA or header/footer)

- `/project-single/:slug`
  - → `/portfolio-s2` (back to portfolio)
  - → `/services` (what we did)
  - → `/contact` (start similar project)

- `/pricing`
  - → `/contact` (plan selection and inquiry)

- `/contact`
  - → `/` or any other main page via header/footer

- `/404`
  - → `/` (primary escape route)

This graph outlines user journeys from initial landing (often `/`) through exploration pages (`/about-me`, `/services`, `/portfolio-s2`, `/pricing`) and into conversion endpoints such as `/contact`, with project detail pages (`/project-single/:slug`) providing the only currently active dynamic detail flow.
