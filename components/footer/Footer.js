import React from 'react'
import Link from "next/link";
import logo from '../../public/images/logo.svg'
import Image from 'next/image';
import { getProjects } from '../../lib/portfolio/getProjects';

const ClickHandler = () => {
    window.scrollTo(10, 0);
}

const Footer = (props) => {
    const projects = getProjects({ surface: 'footer', limit: 6 });

    return (
        <footer className="footer-section">
            <div className="upper-footer">
                <div className="container">
                    <div className="row">
                        <div className="col col-lg-4 col-md-6 col-sm-12 col-12">
                            <div className="widget about-widget">
                                <div className="logo widget-title">
                                    <Image src={logo} alt="logo" />
                                </div>
                                <div className="contact-ft">
                                    <ul>
                                        <li><i className="fi flaticon-phone-call"></i>+ 1 (246) 333-0088</li>
                                        <li><i className="fi flaticon-email"></i>hello@cozacreative.com</li>
                                        <li><i className="fi flaticon-placeholder"></i>Coza Creative
                                            <br /> CozaCreative.com
                                        </li>
                                    </ul>
                                </div>

                            </div>
                        </div>
                        <div className="col col-lg-3 col-md-6 col-sm-12 col-12">
                            <div className="widget link-widget">
                                <div className="widget-title">
                                    <h3>Quick Link</h3>
                                </div>
                                <ul>
                                    <li><Link onClick={ClickHandler} href="/home">Home</Link></li>
                                    <li><Link onClick={ClickHandler} href="/about-me">About</Link></li>
                                    <li><Link onClick={ClickHandler} href="/portfolio-s2">Portfolio</Link></li>
                                </ul>
                            </div>
                        </div>
                        <div className="col col-lg-2 col-md-6 col-sm-12 col-12">
                            <div className="widget link-widget">
                                <div className="widget-title">
                                    <h3>Follow Us</h3>
                                </div>
                                <ul>
                                    <li><Link onClick={ClickHandler} href="/">Behance</Link></li>
                                    <li><Link onClick={ClickHandler} href="/">Instagram</Link></li>
                                    <li><Link onClick={ClickHandler} href="/">Youtube</Link></li>
                                </ul>
                            </div>
                        </div>
                        <div className="col col-lg-3 col-md-6 col-sm-12 col-12">
                            <div className="widget instagram">
                                <div className="widget-title">
                                    <h3>Instagram</h3>
                                </div>
                                <ul className="d-flex">
                                    {projects.map((project, srv) => (
                                        <li key={srv}><Link onClick={ClickHandler} href={"/project-single/[slug]"} as={`/project-single/${project.slug}`}> <Image src={(project.thumbnailImage || project.coverImage).src} alt={project.title} width={(project.thumbnailImage || project.coverImage).width} height={(project.thumbnailImage || project.coverImage).height} /></Link></li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="lower-footer">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col col-lg-6 col-12">
                            <ul className="lower-footer-link">
                                <li><Link onClick={ClickHandler} href="/contact">Privacy & Terms.</Link></li>
                                <li><Link onClick={ClickHandler} href="/contact">Contact Us</Link></li>
                            </ul>
                        </div>
                        <div className="col col-lg-6 col-12">
                            <div className="copy-right">
                                <p className="copyright"> &copy; 2023 <Link onClick={ClickHandler} href="/">Coza Creative</Link>, All Rights
                                    Reserved.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer;
