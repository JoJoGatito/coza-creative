import React from 'react'
import ContactForm from '../ContactFrom/ContactForm'


const ContactArea = (props) => {
    return (
        <div className="contact-page-wrap">
            <section className="contact-page section-padding">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-9">
                            <div className="section-title-s3">
                                <span>Contact</span>
                                <h2>We would love to hear from you</h2>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col col-lg-6">
                            <div className="office-info">
                                <h3>Coza Creative</h3>
                                <div className="row">
                                    <div className="col col-xl-6 col-lg-6 col-md-6 col-12">
                                        <div className="office-info-item">
                                            <div className="office-info-text">
                                                <ul>
                                                    <li><i className="fi flaticon-phone-call"></i> + 1 (246) 333-0088
                                                    </li>
                                                    <li><i className="fi flaticon-email"></i> hello@cozacreative.com
                                                    </li>
                                                    <li><i className="fi flaticon-placeholder"></i> Coza Creative
                                                        <br /> CozaCreative.com</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col col-xl-6 col-lg-6 col-md-6 col-12">
                                        <div className="office-info-item">
                                            <div className="office-info-text">
                                                <ul>
                                                    <li><i className="fi flaticon-phone-call"></i> (406) 555-0120</li>
                                                    <li><i className="fi flaticon-email"></i> coza@cozacreative.com
                                                    </li>
                                                    <li><i className="fi flaticon-placeholder"></i> Coza
                                                        <br /> CozaCreative.com</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="contact-form-area">
                                <ContactForm />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default ContactArea;
