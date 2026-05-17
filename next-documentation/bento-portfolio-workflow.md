# Automatic Bento-Grid Portfolio Workflow

## 1. Goal

This document now describes the implemented automatic bento-grid portfolio workflow for the Next.js pages-router site.

The live workflow replaces hand-curated image imports on the active portfolio surfaces with a generated metadata pipeline that:

- stores source images locally in [`public`](public)
- generates an image metadata manifest at build time
- classifies image aspect ratios automatically
- feeds a CSS Grid-based bento layout on [`/portfolio-s2`](pages/portfolio-s2/index.js:1)
- reuses the same normalized project data on home sections, header/footer thumbnails, and [`/project-single/[slug]`](pages/project-single/[slug].js:1)

### 1.1 Implementation status

- The portfolio buildout was completed following [`next-documentation/site-architecture.md`](next-documentation/site-architecture.md) and this workflow document.
- Stub metadata in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json) was replaced with 13 real portfolio entries.
- Derived outputs in [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json) and [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json) were regenerated.
- Placeholder assets in [`public/portfolio/test-project`](public/portfolio/test-project) were removed.
- Validation completed successfully with `node scripts/generate-portfolio-manifest.mjs` and `npm run build`.

---

## 2. Historical Baseline

The original portfolio implementation was template-driven and manually wired:

- [`api/project.js`](api/project.js:16) imports every project image one by one from [`public/images/project`](public/images/project) and exports a static array.
- [`components/ProjectSection`](components/ProjectSection/ProjectSection.js:10) renders homepage featured projects from the same static array.
- [`components/ProjectSectionS3`](components/ProjectSectionS3/ProjectSectionS3.js:6) powers [`/portfolio-s2`](pages/portfolio-s2/index.js:8) by slicing a subset of projects.
- [`components/header/Header.js`](components/header/Header.js:94) and [`components/footer/Footer.js`](components/footer/Footer.js:59) both reuse the same array for thumbnail lists.
- [`pages/project-single/[slug].js`](pages/project-single/[slug].js:21) resolves a project by slug directly from that in-memory array.
- Existing portfolio page styling is defined in [`styles/sass/page/_portfolio.scss`](styles/sass/page/_portfolio.scss:7).

### Why the previous approach was replaced

1. Every new project requires code edits in [`api/project.js`](api/project.js:1).
2. Image dimensions and aspect ratios are not first-class data.
3. Layout decisions are hardcoded by component slices instead of metadata.
4. Header, footer, homepage, listing, and detail pages all depend on the same fragile manual import model.
5. The current listing in [`components/ProjectSectionS3`](components/ProjectSectionS3/ProjectSectionS3.js:23) is not a real bento layout.

---

## 3. Recommended Free-First Architecture

The recommended architecture uses only local files plus build-time Node scripts. No paid DAM, CMS, or image API is required.

### 3.1 Core idea

Treat [`public`](public) as the source of truth for portfolio media, then generate structured data artifacts before the Next.js build.

### 3.2 Implemented flow

```mermaid
flowchart TD
    A[Add project images to public portfolio folders]
    B[Store editable project content in project source file]
    C[Run metadata generator]
    D[Read local images with sharp]
    E[Write image manifest JSON]
    F[Merge content and manifest into normalized project data]
    G[Render bento grid and detail pages]

    A --> C
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
```

### 3.3 Active source layout

Use a folder-per-project structure under [`public`](public):

```text
public/
  portfolio/
    project-slug/
      cover.jpg
      detail-01.jpg
      detail-02.jpg
      thumb.jpg
    illustrations/
      illustration-01.jpg
      illustration-02.jpg

  images/
    profile/
      headshot.png
```

Recommended generated and source data layout:

```text
data/
  portfolio/
    projects.source.json
    image-manifest.json
    projects.generated.json

scripts/
  generate-portfolio-manifest.mjs
```

This keeps author-managed content separate from generated artifacts.

Guidance:

- Any work that should appear in the portfolio experience, including illustration collections, belongs under [`public/portfolio`](public/portfolio).
- Personal/supporting imagery that is not part of the portfolio browsing experience, such as profile photos for the about page, belongs under [`public/images/profile`](public/images/profile).
- Example portfolio collections already organized this way include [`public/portfolio/amtab`](public/portfolio/amtab), [`public/portfolio/blackcat-bazzar`](public/portfolio/blackcat-bazzar), [`public/portfolio/haus-muerte`](public/portfolio/haus-muerte), [`public/portfolio/iupui`](public/portfolio/iupui), [`public/portfolio/synergy`](public/portfolio/synergy), and [`public/portfolio/illustrations`](public/portfolio/illustrations).
- The metadata source of truth is [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json), while [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json) and [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json) are derived artifacts and should be regenerated rather than hand-maintained.

---

## 4. Local Images in Public

### 4.1 Why local images are the best free-first option

Using [`public`](public) is the best first step because it:

- avoids external hosting cost
- works with the current Next.js setup in [`package.json`](package.json:3)
- is compatible with [`next/image`](pages/project-single/[slug].js:9)
- keeps deployment simple on any static-friendly or Node-based host

### 4.2 Preferred conventions

Each project should ideally have:

- one `cover` image for grid cards
- one optional `thumb` image for tiny header/footer widgets
- one or more `detail` images for the project detail page

For illustration-only collections that are still meant to be presented as portfolio work, the same convention applies if the folder is going to be normalized by [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs:131).

Recommended naming:

- `cover.jpg`
- `thumb.jpg`
- `detail-01.jpg`
- `detail-02.jpg`

Recommended folder naming:

- folder name must equal the public slug
- slug should remain stable once linked from [`/project-single/[slug]`](pages/project-single/[slug].js:1)

### 4.3 Fallback behavior for real asset folders

The generator in [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs:131) no longer requires every asset folder to be perfectly renamed before it can be used.

Current behavior:

- Explicit `cover.*` and `thumb.*` filenames win when present.
- Explicit `detail-##.*` files become the gallery in sorted order when present.
- If no explicit `cover.*` exists, the generator scores all folder images and picks the best cover candidate using filename hints, size, and aspect-ratio suitability.
- If no explicit `thumb.*` exists, the generator picks the best remaining thumbnail candidate and falls back to the chosen cover if needed.
- If no explicit `detail-##.*` files exist, the remaining non-cover and non-thumb images become the gallery.

Caveat:

- Heuristic fallback is designed to support irregular real-world folders, but explicit convention-based filenames are still the safest way to force a specific cover, thumbnail, or gallery order.

---

## 5. Generated Image Metadata Manifest

### 5.1 Purpose

The image manifest captures metadata that the legacy static array in [`api/project.js`](api/project.js:16) did not provide:

- `src`
- `width`
- `height`
- `aspectRatio`
- `orientation`
- `ratioBucket`
- `blurDataURL` optional
- `dominantColor` optional future enhancement

### 5.2 Example manifest shape

```json
{
  "creative-design": {
    "cover": {
      "src": "/portfolio/creative-design/cover.jpg",
      "width": 1600,
      "height": 1200,
      "aspectRatio": 1.3333,
      "orientation": "landscape",
      "ratioBucket": "landscape"
    },
    "thumb": {
      "src": "/portfolio/creative-design/thumb.jpg",
      "width": 800,
      "height": 800,
      "aspectRatio": 1,
      "orientation": "square",
      "ratioBucket": "square"
    },
    "gallery": [
      {
        "src": "/portfolio/creative-design/detail-01.jpg",
        "width": 1400,
        "height": 1800,
        "aspectRatio": 0.7778,
        "orientation": "portrait",
        "ratioBucket": "portrait"
      }
    ]
  }
}
```

### 5.3 Why generate instead of hardcode

Generating metadata prevents manual drift and lets the layout react to real image dimensions rather than guessed classes.

---

## 6. Automatic Aspect-Ratio Classification

### 6.1 Required classification output

Every cover image should be assigned both a precise numeric ratio and a coarse layout bucket.

Recommended buckets:

- `ultrawide`
- `landscape`
- `square`
- `portrait`
- `tall`

### 6.2 Example bucket logic

```js
if ratio >= 1.8 => ultrawide
else if ratio >= 1.15 => landscape
else if ratio > 0.85 => square
else if ratio > 0.6 => portrait
else => tall
```

### 6.3 Why buckets matter

These buckets let the UI decide card spanning without hardcoding item-specific classes like the current `s-${project.Id}` pattern seen in [`components/ProjectSection`](components/ProjectSection/ProjectSection.js:72).

### 6.4 Recommended derived layout fields

Alongside ratio classification, generate:

- `gridColumnSpan`
- `gridRowSpan`
- `cardSize`

Example mapping:

| ratioBucket | gridColumnSpan | gridRowSpan | cardSize |
|---|---:|---:|---|
| ultrawide | 2 | 1 | wide |
| landscape | 2 | 1 | wide |
| square | 1 | 1 | standard |
| portrait | 1 | 2 | tall |
| tall | 1 | 2 | tall |

An optional refinement is to cap repeated wide cards so the grid stays visually balanced.

---

## 7. Project Data Model Changes

### 7.1 Problem with current model

The current model in [`api/project.js`](api/project.js:16) mixes demo content, image module imports, and display fields in one file.

### 7.2 Active normalized model

The current structure uses a source model plus generated model.

#### Source content example

```json
{
  "id": "creative-design",
  "slug": "creative-design",
  "title": "Creative Design",
  "year": 2026,
  "category": "Brand Design",
  "summary": "Identity system and portfolio presentation for a modern brand.",
  "client": "Internal Showcase",
  "services": ["Branding", "UI Design"],
  "tags": ["branding", "portfolio"],
  "featured": true,
  "showOnHome": true,
  "showInHeaderGallery": true,
  "showInFooterGallery": true,
  "sortOrder": 10
}
```

#### Generated project example

```json
{
  "id": "creative-design",
  "slug": "creative-design",
  "title": "Creative Design",
  "summary": "Identity system and portfolio presentation for a modern brand.",
  "coverImage": {
    "src": "/portfolio/creative-design/cover.jpg",
    "width": 1600,
    "height": 1200,
    "ratioBucket": "landscape"
  },
  "thumbnailImage": {
    "src": "/portfolio/creative-design/thumb.jpg",
    "width": 800,
    "height": 800,
    "ratioBucket": "square"
  },
  "gallery": [],
  "layout": {
    "gridColumnSpan": 2,
    "gridRowSpan": 1,
    "cardSize": "wide"
  },
  "surfaces": {
    "home": true,
    "portfolio": true,
    "header": true,
    "footer": true,
    "detail": true
  }
}
```

### 7.3 Recommended compatibility layer

[`api/project.js`](api/project.js:1) remains in place as a thin compatibility adapter for older template-only components that still expect the legacy shape, while the active site surfaces read normalized portfolio data through [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js:1) and [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js:1).

---

## 8. Build-Time Scripts

### 8.1 Script responsibilities

[`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs:1) currently:

1. scans [`public`](public) for portfolio folders
2. reads image dimensions with `sharp`
3. classifies aspect ratios
4. builds [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json)
5. merges that manifest with source content
6. writes [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json)
7. enforces `id === slug` in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json)
8. requires every source entry to have a matching manifest entry

Selection details:

- `cover.*`, `thumb.*`, and `detail-##.*` filenames override fallback logic.
- When those files are absent, heuristic scoring selects cover and thumbnail images from the real folder contents.
- Gallery fallback uses all remaining images after the selected cover and thumbnail are removed.

### 8.2 Recommended tooling

- `fs/promises`
- `path`
- `sharp` already present in [`package.json`](package.json:38)

### 8.3 Recommended script names

- [`scripts/generate-portfolio-manifest.mjs`](scripts/generate-portfolio-manifest.mjs:1)
- optional wrapper script [`scripts/build-portfolio-data.mjs`](scripts/build-portfolio-data.mjs:1)

### 8.4 Active npm scripts and regeneration

The active scripts section in [`package.json`](package.json:3) includes:

```json
{
  "portfolio:generate": "node scripts/generate-portfolio-manifest.mjs",
  "prebuild": "npm run portfolio:generate",
  "predev": "npm run portfolio:generate"
}
```

Manual regeneration command:

```bash
node scripts/generate-portfolio-manifest.mjs
```

### 8.5 Why prebuild and predev both matter

- `prebuild` guarantees production consistency.
- `predev` keeps local development aligned after image/content edits.

If generation time becomes annoying in development, the script can later be optimized for incremental output.

---

## 9. CSS Grid-Based Bento Layout

### 9.1 Replace the current listing approach

The current portfolio listing in [`components/ProjectSectionS3`](components/ProjectSectionS3/ProjectSectionS3.js:23) is a simple stacked flex layout. The new listing should instead use CSS Grid.

### 9.2 Recommended component direction

Create a dedicated bento component such as:

- [`components/portfolio/PortfolioBentoGrid.js`](components/portfolio/PortfolioBentoGrid.js:1)
- [`components/portfolio/PortfolioCard.js`](components/portfolio/PortfolioCard.js:1)

Use metadata-driven classes or inline CSS variables:

```jsx
style={{
  '--col-span': project.layout.gridColumnSpan,
  '--row-span': project.layout.gridRowSpan,
}}
```

### 9.3 Recommended SCSS structure

Add portfolio-specific bento styles alongside the existing rules in [`styles/sass/page/_portfolio.scss`](styles/sass/page/_portfolio.scss:7), or split them into a partial such as [`styles/sass/page/_portfolio-bento.scss`](styles/sass/page/_portfolio-bento.scss:1).

### 9.4 Example layout rules

```scss
.portfolio-bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 24px;
  grid-auto-flow: dense;
}

.portfolio-bento-card {
  grid-column: span var(--col-span, 1);
  grid-row: span var(--row-span, 1);
}
```

### 9.5 Layout recommendation

- Use 12 columns on desktop.
- Use dense packing only if it does not create confusing reading order.
- Preserve DOM order for accessibility and predictable keyboard navigation.
- Prefer image-first cards with overlay metadata and strong hover states.

---

## 10. Page and Component Updates

### 10.1 Portfolio listing page

Update [`pages/portfolio-s2/index.js`](pages/portfolio-s2/index.js:8) so it renders the new bento grid instead of the current [`components/ProjectSectionS3`](components/ProjectSectionS3/ProjectSectionS3.js:6) slice-based section.

Recommended outcome:

- page keeps existing shell with [`Header2`](pages/portfolio-s2/index.js:2), [`PageTitle`](pages/portfolio-s2/index.js:3), [`Footer`](pages/portfolio-s2/index.js:6), and [`Scrollbar`](pages/portfolio-s2/index.js:4)
- body swaps to generated portfolio data and new bento grid component

### 10.2 Homepage project sections

Refactor [`components/ProjectSection`](components/ProjectSection/ProjectSection.js:10) to read normalized data rather than legacy imported modules.

Recommended behavior:

- filter projects with `surfaces.home === true`
- keep carousel or replace with a compact bento strip later
- prefer `coverImage` over legacy `pImg`

For any secondary homepage portfolio section variants, the same selector pattern should apply.

### 10.3 Header and footer thumbnails

Update [`components/header/Header.js`](components/header/Header.js:94) and [`components/footer/Footer.js`](components/footer/Footer.js:59) to use `thumbnailImage` or fallback to `coverImage`.

Recommended behavior:

- query only items flagged for those surfaces
- limit to a small number such as 6
- use square images where possible for visual consistency

### 10.4 Project detail page

[`pages/project-single/[slug].js`](pages/project-single/[slug].js:18) now uses normalized generated data instead of legacy imports.

Implemented detail-page behavior:

- `coverImage` or first gallery image as hero
- structured detail fields from source data
- gallery loop from generated `gallery`, with rendering guarded when no additional gallery images remain
- related projects selected from normalized records using category/tag affinity
- missing slugs or missing projects render a safe not-found state
- empty share links and placeholder `/` values are suppressed

### 10.5 Transitional data accessor

Create a single accessor layer such as:

- [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js:1)
- [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js:1)

This prevents presentation components from importing raw JSON directly.

---

## 11. Responsive Behavior

### 11.1 Recommended breakpoints

Align with the site's current responsive conventions seen in [`components/ProjectSection`](components/ProjectSection/ProjectSection.js:23) and [`styles/sass/page/_portfolio.scss`](styles/sass/page/_portfolio.scss:54).

Suggested grid behavior:

| Viewport | Columns | Behavior |
|---|---:|---|
| 1200+ | 12 | full bento spanning |
| 992 to 1199 | 8 | simplify wide spans |
| 768 to 991 | 4 | collapse to balanced cards |
| below 768 | 1 or 2 | mostly single-column reading flow |

### 11.2 Responsive rules

- On tablet, normalize extreme spans to avoid awkward holes.
- On mobile, prefer a strict reading order over dense packing.
- Maintain stable card heights using aspect-ratio boxes or exact image dimensions.
- Avoid hover-only information on touch devices.

### 11.3 Accessibility considerations

- Keep text readable over imagery.
- Preserve heading hierarchy.
- Ensure cards remain keyboard-focusable via [`Link`](components/ProjectSectionS3/ProjectSectionS3.js:31).
- Do not rely only on color or motion to communicate state.

---

## 12. Completed implementation summary

The implemented portfolio buildout now consists of:

1. local media folders under [`public/portfolio`](public/portfolio)
2. real editable metadata in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json:1)
3. generated outputs in [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json:1) and [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json:1)
4. normalized accessors through [`lib/portfolio/getProjects.js`](lib/portfolio/getProjects.js:1) and [`lib/portfolio/getProjectBySlug.js`](lib/portfolio/getProjectBySlug.js:1)
5. active UI usage across [`/portfolio-s2`](pages/portfolio-s2/index.js:1), shared portfolio surfaces, and [`/project-single/[slug]`](pages/project-single/[slug].js:1)
6. retained compatibility through [`api/project.js`](api/project.js:1) for legacy template-only consumers

## 13. Regeneration and validation

Source of truth and regeneration rules:

- Edit text metadata, ordering, and surface flags in [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json:1).
- Add or replace media in the matching folder under [`public/portfolio`](public/portfolio).
- Regenerate derived artifacts with `node scripts/generate-portfolio-manifest.mjs`.
- Treat [`data/portfolio/image-manifest.json`](data/portfolio/image-manifest.json:1) and [`data/portfolio/projects.generated.json`](data/portfolio/projects.generated.json:1) as generated outputs.

Validation status:

- `node scripts/generate-portfolio-manifest.mjs` completed successfully.
- `npm run build` completed successfully.

## 14. Operational caveats

| Caveat | Current behavior |
|---|---|
| Explicit naming overrides | `cover.*`, `thumb.*`, and `detail-##.*` always win when present |
| Heuristic fallback | Used only when explicit filenames are absent, so real asset folders can still be consumed |
| Gallery fallback | Remaining non-cover and non-thumb images are used when explicit `detail-##.*` files are absent |
| Source vs generated data | [`data/portfolio/projects.source.json`](data/portfolio/projects.source.json:1) is authoritative; generated JSON should be regenerated |
| Slug alignment | Source `id` and `slug` must match the folder slug so detail routes remain stable |
