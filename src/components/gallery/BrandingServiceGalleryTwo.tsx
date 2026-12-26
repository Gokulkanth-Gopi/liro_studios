import ragaa from '../../../public/assets/img/client-projects/ragaa.webp';
import shireenGlitz from '../../../public/assets/img/client-projects/shireen-glitz.webp';
import Image from 'next/image';
import './branding-gallery.scss';


const BrandingServiceGalleryTwo = () => {
    return (
        <div className="tp-pd-3-gallery-area liro-branding-gallery">
            <div className="container-fluid">
                <div className="row gx-20">
                    <div className="col-lg-6">
                        <div className="tp-pd-3-gallery-img medium-img mb-20">
                            <Image data-speed=".8" src={ragaa} alt="Ragaa: logo on a stage with a veena and mridangam" sizes="(max-width: 991px) 96vw, 50vw" />
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="tp-pd-3-gallery-img medium-img mb-20">
                            <Image data-speed=".8" src={shireenGlitz} alt="Shireen Glitz: logo on a boutique shopping bag" sizes="(max-width: 991px) 96vw, 50vw" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrandingServiceGalleryTwo;