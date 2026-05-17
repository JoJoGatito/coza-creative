import React, { useState } from 'react'
import Link from "next/link";
import logo from '../../public/images/logo.svg'
import MobileMenu from '../MobileMenu/MobileMenu';
import Image from 'next/image';
import { getProjects } from '../../lib/portfolio/getProjects';

const Header = (props) => {

    const [menuActive, setMenuState] = useState(false);
    const [rightActive, setRightState] = useState(false);

    const ClickHandler = () => {
        window.scrollTo(10, 0);
    }

    const SubmitHandler = (e) => {
        e.preventDefault()
    }

    const projects = getProjects({ surface: 'header', limit: 6 });

    return (
        <header className={`header-area ${props.hclass}`}>
            <div id="header-sticky" className="menu-area">
                <div className="container-fluid">
                    <div className="second-menu">
                        <div className="row align-items-center">
                            <div className="col-xl-2 col-lg-2 col-md-7 col-7">
                                <div className="logo">
                                    <Link onClick={ClickHandler} href="/home"><Image src={logo} alt="logo" /></Link>
                                </div>
                            </div>
                            <div className="col-xl-8 col-lg-8 col-md-1 col-1 text-right text-xl-right d-none d-lg-block">
                                <div className="main-menu">
                                    <nav id="mobile-menu">
                                        <ul className="nav">
                                            <li className="has-submenu">
                                                <Link onClick={ClickHandler} href="/home">_home</Link>
                                                <ul className="sub-menu">
                                                    <li><Link onClick={ClickHandler} href="/home">Home Page 01</Link></li>
                                                    <li><Link onClick={ClickHandler} href="/resume">Resume</Link></li>
                                                </ul>
                                            </li>
                                            <li className="has-submenu"><Link onClick={ClickHandler} href="/about-me">_pages</Link>
                                                <ul className="sub-menu">
                                                    <li><Link onClick={ClickHandler} href="/about-me">About Me</Link></li>
                                                    <li><Link onClick={ClickHandler} href="/services">Services</Link></li>
                                                    <li><Link onClick={ClickHandler} href="/pricing">Pricing</Link></li>
                                                </ul>
                                            </li>
                                            <li><Link onClick={ClickHandler} href="/portfolio-s2">_portfolio</Link></li>
                                            <li><Link onClick={ClickHandler} href="/contact">_contact</Link></li>
                                        </ul>
                                    </nav>
                                </div>
                            </div>
                            <div className="col-xl-2 col-lg-2 col-md-4 col-3 text-left">
                                <div className="header-area-right">
                                    <ul>
                                        <li><Link onClick={ClickHandler} href="/" className="search-toggle-btn"><i className="ti-search" onClick={() => setMenuState(!menuActive)}></i></Link>
                                        </li>
                                        <li className="header-right-menu-wrapper">
                                            <div className="right-menu-toggle-btn">
                                                <div className="right-menu-toggle-btn-wrap" onClick={() => setRightState(!rightActive)}>
                                                    <span></span>
                                                    <span></span>
                                                    <span></span>
                                                </div>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-1">
                                <MobileMenu />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className={`header-search-form ${menuActive ? "active" : ""}`}>
                <button className="close-header-search" onClick={() => setMenuState(!menuActive)}><i className="ti-close"></i></button>
                <form method="post" onSubmit={SubmitHandler}>
                    <div className="form-group">
                        <input type="text" name="search" value="" placeholder="Search Here" required="" />
                        <button type="submit" className="search-btn"><i className="ti-search"></i></button>
                    </div>
                </form>
            </div>
            <div className={`header-right-menu-wrap ${rightActive ? "right-menu-active" : ""}`}>
                <div className="all-close" onClick={() => setRightState(!rightActive)}></div>
                <button className="right-menu-close" onClick={() => setRightState(!rightActive)}><i className="ti-close"></i></button>
                <div className="logo"><Image src={logo} alt="" /></div>
                <div className="header-right-sec">
                    <div className="project-widget widget">
                        <h3>Our Latest Projects</h3>
                        <ul className="d-flex">
                            {projects.map((project, srv) => (
                                <li key={srv}><Link onClick={ClickHandler} href={"/project-single/[slug]"} as={`/project-single/${project.slug}`}> <Image src={(project.thumbnailImage || project.coverImage).src} alt={project.title} width={(project.thumbnailImage || project.coverImage).width} height={(project.thumbnailImage || project.coverImage).height} /></Link></li>
                            ))}
                        </ul>
                    </div>
                    <div className="widget contact-widget">
                        <div className="widget-title">
                            <h3>Contact Us</h3>
                        </div>
                        <div className="contact-ft">
                            <ul>
                                <li><i className="fi flaticon-placeholder"></i>Coza Creative
                                    <br /> CozaCreative.com</li>
                                <li><i className="fi flaticon-phone-call"></i>+ 1 (246) 333-0088 <br />
                                    + 1 (246) 333-0088</li>
                                <li><i className="fi flaticon-email"></i>hello@cozacreative.com</li>
                            </ul>
                        </div>
                    </div>
                    {/* Newsletter widget removed: newsletter functionality is no longer supported */}
                </div>
            </div>
        </header>
    )
}

export default Header;
