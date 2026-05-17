import React from 'react';
import PortfolioCard from './PortfolioCard';

const PortfolioBentoGrid = ({ projects = [] }) => {
    return (
        <section className="portfolio-bento-section section-padding">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-11">
                        <div className="section-title-s3 text-center">
                            <span>Recent Work</span>
                            <h2>Built from generated media metadata and ready to scale as the portfolio grows.</h2>
                        </div>
                    </div>
                </div>

                <div className="portfolio-bento-grid">
                    {projects.map((project) => (
                        <PortfolioCard key={project.id} project={project} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PortfolioBentoGrid;
