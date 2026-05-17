import React, { Fragment } from 'react';
import Header2 from '../../components/Header2/Header2';
import PageTitle from '../../components/pagetitle/PageTitle'
import Scrollbar from '../../components/scrollbar/scrollbar'
import Footer from '../../components/footer/Footer';
import Services from '../../api/service'
import VideoSectionS2 from '../../components/VideoSectionS2/VideoSectionS2';
import ExprienceService from '../../components/ExprienceService/ExprienceService';
import TeamSectionS2 from '../../components/TeamSectionS2/TeamSectionS2';
import Image from 'next/image';

const ServicePage = (props) => {

    return (
        <Fragment>
            <Header2 hclass={'header-style-3'} />
            <PageTitle pageTitle={'our-services'} pagesub={'service'} />
            <section className="service-page section-padding pb-0">
                <div className="service-section-s2 section-padding pt-0">
                    <div className="container">
                        <div className="service-wrap">
                            <div className="row">
                                {Services.slice(1, 5).map((service, srv) => (
                                    <div className="col col-lg-3 col-md-6 col-12" key={srv}>
                                        <div className="service-item">
                                            <i><Image src={service.sIcon} alt="" /></i>
                                            <h2>{service.title}</h2>
                                            <p>{service.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                <VideoSectionS2 />
                <ExprienceService sTitle={'section-title-s3 text-center'}/>
                <TeamSectionS2 />
            </section>
            <Footer />
            <Scrollbar />
        </Fragment>
    )
};
export default ServicePage;
