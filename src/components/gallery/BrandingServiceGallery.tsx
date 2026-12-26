import Image from 'next/image';
import './branding-gallery.scss';

import hastham from '../../../public/assets/img/client-projects/hastham-naturals.webp';
import sdDecors from '../../../public/assets/img/client-projects/sd-decors.webp';
import nurMaa from '../../../public/assets/img/client-projects/nur-maa.webp';
import vedhusKit from '../../../public/assets/img/client-projects/vedhus-brand-kit.webp';

const work = [
    { img: hastham, alt: "Hastham Naturals: logo on oil, honey and dry fruit packaging" },
    { img: sdDecors, alt: "SD Decors & Events: gold monogram on an event backdrop" },
    { img: nurMaa, alt: "Nur-Maa: lotus logo on a cream jar and soap" },
];

const BrandingServiceGallery = () => {
    return (
        <div className="tp-pd-3-gallery-area liro-branding-gallery">
            <div className="container container-1800">
                <div className="row gx-20">
                    {work.map((item) => (
                        <div key={item.alt} className="col-lg-4">
                            <div className="tp-pd-3-gallery-img small-img mb-20">
                                <Image src={item.img} alt={item.alt} data-speed=".8" sizes="(max-width: 991px) 92vw, 33vw" />
                            </div>
                        </div>
                    ))}
                    <div className="col-lg-12">
                        <div className="tp-pd-3-gallery-img is-whole mb-20">
                            <Image src={vedhusKit} alt="Vedhu's Organic brand kit: bag, gift box, hair oil, soaps, cards and notebook" sizes="92vw" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrandingServiceGallery;
