import React from "react";


const PartnerSection = (props) => {
    return (
        <section className={`partners-section ${props.pClass || ''}`}></section>
    );
}

export default PartnerSection;
