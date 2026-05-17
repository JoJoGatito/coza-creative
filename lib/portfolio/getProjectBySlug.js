import { getProjects } from './getProjects';

export const getProjectBySlug = (slug) => {
    if (!slug) {
        return null;
    }

    return getProjects().find((project) => project.slug === slug) ?? null;
};

export default getProjectBySlug;
