import generatedProjects from '../../data/portfolio/projects.generated.json';

const sortProjects = (projects) =>
    [...projects].sort((left, right) => {
        const sortDelta = (left.sortOrder ?? 0) - (right.sortOrder ?? 0);

        if (sortDelta !== 0) {
            return sortDelta;
        }

        return left.title.localeCompare(right.title);
    });

export const getProjects = (options = {}) => {
    const {
        surface,
        limit,
        excludeSlug,
        featured,
    } = options;

    let projects = sortProjects(generatedProjects);

    if (surface) {
        projects = projects.filter((project) => project.surfaces?.[surface]);
    }

    if (typeof featured === 'boolean') {
        projects = projects.filter((project) => Boolean(project.featured) === featured);
    }

    if (excludeSlug) {
        projects = projects.filter((project) => project.slug !== excludeSlug);
    }

    if (typeof limit === 'number') {
        projects = projects.slice(0, limit);
    }

    return projects;
};

export default getProjects;
