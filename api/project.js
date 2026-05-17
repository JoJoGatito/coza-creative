import { getProjects } from '../lib/portfolio/getProjects';

const toLegacyImage = (image) => ({
    src: image.src,
    width: image.width,
    height: image.height,
});

const Projects = getProjects().map((project, index) => ({
    Id: String(index + 1),
    pImg: toLegacyImage(project.coverImage),
    psImg: toLegacyImage(project.gallery?.[0] || project.coverImage),
    title: project.title,
    slug: project.slug,
    sub: [project.year, project.category].filter(Boolean).join(' - '),
    description: project.description || project.summary,
    filterName: (project.tags || []).join(' '),
}));

export default Projects;
