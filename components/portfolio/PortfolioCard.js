import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

const PortfolioCard = ({ project }) => {
    return (
        <article
            className={`portfolio-bento-card portfolio-bento-card--${project.layout?.cardSize || 'standard'}`}
            style={{
                '--col-span': project.layout?.gridColumnSpan || 1,
                '--row-span': project.layout?.gridRowSpan || 1,
            }}
        >
            <Link className="portfolio-bento-card__link" href={`/project-single/${project.slug}`}>
                <div className="portfolio-bento-card__media">
                    <Image
                        src={project.coverImage.src}
                        alt={project.title}
                        width={project.coverImage.width}
                        height={project.coverImage.height}
                    />
                </div>

                <div className="portfolio-bento-card__content">
                    <span className="portfolio-bento-card__eyebrow">
                        {[project.year, project.category].filter(Boolean).join(' · ')}
                    </span>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                </div>
            </Link>
        </article>
    );
};

export default PortfolioCard;
