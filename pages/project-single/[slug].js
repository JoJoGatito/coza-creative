import React, { Fragment } from 'react';
import Header2 from '../../components/Header2/Header2';
import PageTitle from '../../components/pagetitle/PageTitle'
import Scrollbar from '../../components/scrollbar/scrollbar'
import { useRouter } from 'next/router'
import Footer from '../../components/footer/Footer';
import Link from "next/link";
import Image from 'next/image';
import { getProjects } from '../../lib/portfolio/getProjects';
import { getProjectBySlug } from '../../lib/portfolio/getProjectBySlug';


const ClickHandler = () => {
    window.scrollTo(10, 0);
}


const ProjectSinglePage = (props) => {

    const router = useRouter()
    const projectSlug = typeof router.query.slug === 'string' ? router.query.slug : '';

    const projectDetails = getProjectBySlug(projectSlug)
    const relatedProjects = getProjects({ surface: 'detail', excludeSlug: projectSlug })
        .sort((left, right) => {
            const currentTags = projectDetails?.tags || [];
            const leftScore = Number(left.category === projectDetails?.category) + left.tags.filter((tag) => currentTags.includes(tag)).length;
            const rightScore = Number(right.category === projectDetails?.category) + right.tags.filter((tag) => currentTags.includes(tag)).length;

            return rightScore - leftScore;
        })
        .slice(0, 3)

    const projectGallery = projectDetails?.gallery || [];
    const heroImage = projectGallery[0] || projectDetails?.coverImage
    const galleryImages = heroImage?.src === projectGallery[0]?.src ? projectGallery.slice(1) : projectGallery;
    const shareLinks = Object.entries(projectDetails?.shareLinks || {}).filter(([, href]) => href && href !== '/');

    if (router.isReady && !projectDetails) {
        return (
            <Fragment>
                <Header2 hclass={'header-style-3'} />
                <PageTitle pageTitle={'Project'} pagesub={'Project'} />
                <div className="porfolio-single-page">
                    <div className="portfolio-details-wrap section-padding">
                        <div className="container">
                            <div className="portfolio-details-text text-center">
                                <h2>Project not found</h2>
                                <p>The requested portfolio entry is not available in the generated dataset.</p>
                                <Link href="/portfolio-s2">Return to portfolio</Link>
                            </div>
                        </div>
                    </div>
                </div>
                <Footer />
                <Scrollbar />
            </Fragment>
        )
    }

    return (
        <Fragment>
            <Header2 hclass={'header-style-3'} />
            <PageTitle pageTitle={projectDetails?.title || 'Project'} pagesub={'Project'} />
            <div className="porfolio-single-page">
                <div className="portfolio-details-wrap section-padding">
                    <div className="container">
                        <div className="row align-items-center">
                            <div className="col-lg-7">
                                <div className="portfolio-details-img">
                                    {heroImage && (
                                        <Image src={heroImage.src} alt={projectDetails?.title || 'Project image'} width={heroImage.width} height={heroImage.height} />
                                    )}
                                </div>
                            </div>
                            <div className="col-lg-5">
                                <div className="portfolio-details-text">
                                    <h2>{projectDetails?.title}</h2>
                                    <div className="portfolio-text-items">
                                        <div className="portfolio-text-item">
                                            <h4>Client:</h4>
                                            <span>{projectDetails?.client || 'N/A'}</span>
                                        </div>
                                        <div className="portfolio-text-item">
                                            <h4>Designer:</h4>
                                            <span>{projectDetails?.designer || 'N/A'}</span>
                                        </div>
                                        <div className="portfolio-text-item">
                                            <h4>Category:</h4>
                                            <span>{projectDetails?.category || 'N/A'}</span>
                                        </div>
                                        {!!shareLinks.length && (
                                            <div className="portfolio-text-item">
                                                <h4>Share:</h4>
                                                <div className="social">
                                                    {shareLinks.map(([network, href]) => (
                                                        <Link key={network} onClick={ClickHandler} href={href}>{network.slice(0, 2)}</Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <p>{projectDetails?.description || projectDetails?.summary}</p>
                                    {!!projectDetails?.services?.length && (
                                        <div className="portfolio-service-list">
                                            {projectDetails.services.map((service) => (
                                                <span key={service}>{service}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {!!galleryImages.length && (
                            <div className="portfolio-gallery-grid">
                                {galleryImages.map((image, index) => (
                                    <div className="portfolio-gallery-grid__item" key={`${image.src}-${index}`}>
                                        <Image src={image.src} alt={`${projectDetails.title} gallery ${index + 1}`} width={image.width} height={image.height} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                {!!relatedProjects.length && (
                    <div className="recent-project-section section-padding pt-0">
                        <div className="container">
                            <div className="section-title-s3">
                                <span>Recent Portfolio</span>
                                <h2>Related Work</h2>
                            </div>
                            <div className="project-active-s2">
                                <div className="row">
                                    {relatedProjects.map((project, srv) => (
                                        <div className="col-lg-4 col-md-6 col-12" key={srv}>
                                            <div className={`project-item s-${(srv % 3) + 1}`}>
                                                <div className="project-img">
                                                    <Image src={project.coverImage.src} alt={project.title} width={project.coverImage.width} height={project.coverImage.height} />
                                                </div>
                                                <div className="project-text">
                                                    <h2><Link onClick={ClickHandler} href={"/project-single/[slug]"} as={`/project-single/${project.slug}`}>{project.title}</Link></h2>
                                                    <span>{[project.year, project.category].filter(Boolean).join(' - ')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
            <Scrollbar />
        </Fragment>
    )
};
export default ProjectSinglePage;
