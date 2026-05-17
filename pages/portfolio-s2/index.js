import React, { Fragment } from 'react';
import Header2 from '../../components/Header2/Header2';
import PageTitle from '../../components/pagetitle/PageTitle'
import Scrollbar from '../../components/scrollbar/scrollbar'
import Footer from '../../components/footer/Footer';
import PortfolioBentoGrid from '../../components/portfolio/PortfolioBentoGrid';
import { getProjects } from '../../lib/portfolio/getProjects';

const PortfolioPageS2 = (props) => {
    const projects = getProjects({ surface: 'portfolio' });

    return (
        <Fragment>
            <Header2 hclass={'header-style-3'} />
            <PageTitle pageTitle={'Portfolio'} pagesub={'portfolio'} />
            <div className="porfolio-page">
                <PortfolioBentoGrid projects={projects} />
            </div>
            <Footer />
            <Scrollbar />
        </Fragment>
    )
};
export default PortfolioPageS2;
