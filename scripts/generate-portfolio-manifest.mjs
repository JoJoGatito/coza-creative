import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const publicPortfolioDir = path.join(rootDir, 'public', 'portfolio');
const sourcePath = path.join(rootDir, 'data', 'portfolio', 'projects.source.json');
const manifestPath = path.join(rootDir, 'data', 'portfolio', 'image-manifest.json');
const generatedPath = path.join(rootDir, 'data', 'portfolio', 'projects.generated.json');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.bmp', '.svg']);

const roundRatio = (ratio) => Number(ratio.toFixed(4));

const getRatioBucket = (ratio) => {
  if (ratio >= 1.8) return 'ultrawide';
  if (ratio >= 1.15) return 'landscape';
  if (ratio > 0.85) return 'square';
  if (ratio > 0.6) return 'portrait';
  return 'tall';
};

const getOrientation = (width, height) => {
  if (width === height) return 'square';
  return width > height ? 'landscape' : 'portrait';
};

const getLayoutForBucket = (ratioBucket) => {
  switch (ratioBucket) {
    case 'ultrawide':
    case 'landscape':
      return { gridColumnSpan: 2, gridRowSpan: 1, cardSize: 'wide' };
    case 'portrait':
    case 'tall':
      return { gridColumnSpan: 1, gridRowSpan: 2, cardSize: 'tall' };
    case 'square':
    default:
      return { gridColumnSpan: 1, gridRowSpan: 1, cardSize: 'standard' };
  }
};

const readJson = async (filePath) => JSON.parse(await fs.readFile(filePath, 'utf8'));

const isImageFile = (fileName) => IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());

const sortFileNames = (fileNames) =>
  [...fileNames].sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));

const normalizeFileName = (fileName) =>
  path
    .basename(fileName, path.extname(fileName))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const ensureDirectory = async (directoryPath) => {
  await fs.mkdir(directoryPath, { recursive: true });
};

const getImageMetadata = async (absolutePath, publicSrc) => {
  const metadata = await sharp(absolutePath).metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error(`Missing image dimensions for ${absolutePath}`);
  }

  const aspectRatio = roundRatio(metadata.width / metadata.height);

  return {
    src: publicSrc,
    width: metadata.width,
    height: metadata.height,
    aspectRatio,
    orientation: getOrientation(metadata.width, metadata.height),
    ratioBucket: getRatioBucket(aspectRatio),
  };
};

const findFileByPrefix = (fileNames, prefix) =>
  fileNames.find((fileName) => fileName.toLowerCase().startsWith(prefix));

const findGalleryFiles = (fileNames) =>
  fileNames
    .filter((fileName) => /^detail-\d+\./i.test(fileName))
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));

const toManifestImage = ({ fileName, ...imageMetadata }) => imageMetadata;

const scoreCoverCandidate = ({ fileName, width, height, ratioBucket }) => {
  const normalized = normalizeFileName(fileName);
  let score = (width * height) / 1_000_000;

  if (/^cover\b/.test(normalized)) score += 1000;
  if (/\b(cover|hero)\b/.test(normalized)) score += 300;
  if (/\b(header|banner|display)\b/.test(normalized)) score += 180;
  if (/\b(mockup|poster|flyer|campaign|advertisement|advertisements|ad)\b/.test(normalized)) score += 120;
  if (/\b(product|photography|social|feed)\b/.test(normalized)) score += 40;
  if (/\b(screenshot|wireframe|approval|document|page)\b/.test(normalized)) score -= 100;
  if (/\b(logo|icon)\b/.test(normalized)) score -= 120;

  if (ratioBucket === 'landscape') score += 40;
  if (ratioBucket === 'square') score += 25;
  if (ratioBucket === 'portrait') score += 10;

  return score;
};

const scoreThumbCandidate = ({ fileName, width, height, aspectRatio }) => {
  const normalized = normalizeFileName(fileName);
  let score = (width * height) / 2_000_000;

  if (/^thumb\b/.test(normalized)) score += 1000;
  if (/\b(thumb|icon|logo|profile|avatar)\b/.test(normalized)) score += 160;
  if (/\b(screenshot|wireframe|approval|document|page)\b/.test(normalized)) score -= 80;

  score -= Math.abs(aspectRatio - 1) * 120;

  return score;
};

const pickBestImage = (images, scorer) => {
  if (!images.length) {
    return null;
  }

  return images.reduce((bestImage, currentImage) =>
    scorer(currentImage) > scorer(bestImage) ? currentImage : bestImage,
  );
};

const buildManifest = async () => {
  const entries = await fs.readdir(publicPortfolioDir, { withFileTypes: true });
  const projectDirectories = entries.filter((entry) => entry.isDirectory());
  const manifest = {};

  for (const directory of projectDirectories) {
    const slug = directory.name;
    const absoluteProjectDir = path.join(publicPortfolioDir, slug);
    const fileNames = sortFileNames(
      (await fs.readdir(absoluteProjectDir)).filter((fileName) => isImageFile(fileName)),
    );

    if (!fileNames.length) {
      continue;
    }

    const imageEntries = await Promise.all(
      fileNames.map(async (fileName) => ({
        fileName,
        ...(await getImageMetadata(path.join(absoluteProjectDir, fileName), `/portfolio/${slug}/${fileName}`)),
      })),
    );

    const coverFile = findFileByPrefix(fileNames, 'cover.');
    const thumbFile = findFileByPrefix(fileNames, 'thumb.');
    const galleryFiles = findGalleryFiles(fileNames);

    const coverEntry = coverFile
      ? imageEntries.find((image) => image.fileName === coverFile)
      : pickBestImage(imageEntries, scoreCoverCandidate);

    if (!coverEntry) {
      throw new Error(`Project \"${slug}\" does not contain a usable image.`);
    }

    const thumbEntry = thumbFile
      ? imageEntries.find((image) => image.fileName === thumbFile)
      : pickBestImage(
          imageEntries.filter((image) => image.fileName !== coverEntry.fileName),
          scoreThumbCandidate,
        ) ?? coverEntry;

    const galleryEntries = galleryFiles.length
      ? galleryFiles
          .map((fileName) => imageEntries.find((image) => image.fileName === fileName))
          .filter(Boolean)
      : imageEntries.filter(
          (image) => image.fileName !== coverEntry.fileName && image.fileName !== thumbEntry.fileName,
        );

    manifest[slug] = {
      cover: toManifestImage(coverEntry),
      thumb: toManifestImage(thumbEntry),
      gallery: galleryEntries.map(toManifestImage),
    };
  }

  return manifest;
};

const buildGeneratedProjects = (sourceProjects, manifest) =>
  sourceProjects
    .map((project) => {
      if (project.slug !== project.id) {
        throw new Error(`Project id and slug must match for ${project.id}`);
      }

      const imageData = manifest[project.slug];

      if (!imageData) {
        throw new Error(`No manifest entry found for project \"${project.slug}\"`);
      }

      return {
        id: project.id,
        slug: project.slug,
        title: project.title,
        year: project.year,
        category: project.category,
        summary: project.summary,
        description: project.description,
        client: project.client,
        designer: project.designer,
        location: project.location,
        services: project.services ?? [],
        tags: project.tags ?? [],
        featured: Boolean(project.featured),
        sortOrder: project.sortOrder ?? 0,
        coverImage: imageData.cover,
        thumbnailImage: imageData.thumb,
        gallery: imageData.gallery,
        layout: getLayoutForBucket(imageData.cover.ratioBucket),
        surfaces: {
          home: Boolean(project.showOnHome),
          portfolio: true,
          header: Boolean(project.showInHeaderGallery),
          footer: Boolean(project.showInFooterGallery),
          detail: true,
          event: Boolean(project.showInEventSection),
        },
        shareLinks: project.shareLinks ?? {},
      };
    })
    .sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));

const main = async () => {
  await ensureDirectory(path.dirname(manifestPath));

  const sourceProjects = await readJson(sourcePath);
  const manifest = await buildManifest();
  const generatedProjects = buildGeneratedProjects(sourceProjects, manifest);

  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  await fs.writeFile(generatedPath, JSON.stringify(generatedProjects, null, 2) + '\n');

  console.log(`Generated ${generatedProjects.length} portfolio project(s).`);
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
