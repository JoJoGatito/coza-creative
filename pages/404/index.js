import React, { Fragment } from 'react';
import Header2 from '../../components/Header2/Header2';
import PageTitle from '../../components/pagetitle/PageTitle'
import Scrollbar from '../../components/scrollbar/scrollbar'
import Footer from '../../components/footer/Footer';
import Error from '../../components/404';

const ErrorPage = (props) => {

    return (
        <Fragment>
            <Header2 hclass={'header-style-3'} />
            <PageTitle pageTitle={'Error 404'} pagesub={'404'} />
            <Error />
            <Footer />
            <Scrollbar />
        </Fragment>
    )
};
export default ErrorPage;
