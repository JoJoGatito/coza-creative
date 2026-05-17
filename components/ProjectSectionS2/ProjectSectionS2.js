import React from 'react';
import Link from "next/link";
import { Slide } from "react-awesome-reveal";
import arrow from '../../public/images/project/arrow.png'
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry"
import Image from 'next/image';
import { getProjects } from '../../lib/portfolio/getProjects';

const ProjectSectionS2 = (props) => {

    const projects = getProjects({ surface: 'portfolio', limit: 4 });

    const ClickHandler = () => {
        window.scrollTo(10, 0);
    }

    return (
        <section className={`project-section-s2 section-padding ${props.pClass}`}>
            <div className="container">
                <div className="project-wrap sortable-gallery">
                    <div className="row masonry-gallery">
                        <ResponsiveMasonry columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 2 }}>
                            <Masonry columnsCount={4} gutter="20px">
                                {projects.map((project, srv) => (
                                    <div className="grid-item" key={project.id || srv}>
                                        <Slide direction='up' triggerOnce={'false'}>
                                            <div className="project-item">
                                                <div className="project-img">
                                                    <Image
                                                        src={project.coverImage.src}
                                                        alt={project.title}
                                                        width={project.coverImage.width}
                                                        height={project.coverImage.height}
                                                    />
                                                </div>
                                                <div className="project-text">
                                                    <div className="project-left">
                                                        <h2><Link onClick={ClickHandler} href={"/project-single/[slug]"} as={`/project-single/${project.slug}`}>{project.title}</Link></h2>
                                                        <span>{[project.year, project.category].filter(Boolean).join(' - ')}</span>
                                                    </div>
                                                    <div className="arrow-btn">
                                                        <Link onClick={ClickHandler} href={"/project-single/[slug]"} as={`/project-single/${project.slug}`}><i className="ti-arrow-top-right"></i></Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </Slide>
                                    </div>
                                ))}
                            </Masonry>
                        </ResponsiveMasonry>

                    </div>
                    <div className="project-btn">
                        <Link onClick={ClickHandler} href="/portfolio-s2" className="fancy-btn">Click More <i className="ti-arrow-down"></i></Link>
                    </div>
                </div>
            </div>
            <div className="left-arrow">
                <Image src={arrow} alt="" />
            </div>
        </section>
    );
}

export default ProjectSectionS2;
