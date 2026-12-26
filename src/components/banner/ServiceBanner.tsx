import banner from '../../../public/assets/img/service-page/banner.webp';
import bannerDark from '../../../public/assets/img/service-page/banner-dark.webp';
import ThemedImage from '../shared/ThemedImage/ThemedImage';
import './service-banner.scss';
import serviceBg from '../../../public/assets/img/services/service-4-bg.webp';
import Image from 'next/image';
 

const ServiceFourBanner = () => {
    return (
        <div className="tp-service-4-banner-area p-relative">
            <div className="tp-service-4-bg-shape">
                <Image src={serviceBg} alt="" sizes="100vw" loading="eager" fetchPriority="high" style={{ objectFit: "cover" }} />
            </div>
            <div className="container container-1320">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="tp-service-4-banner-breadcrumb p-relative pb-25">
                            <span>Our Services</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="ar-banner-wrap ar-about-us-4">
                <div className="liro-service-banner" data-speed=".8">
                    <ThemedImage
                        image={{ image: banner, dark: bannerDark, alt: "Camera, brand packaging, a website on a monitor, a phone, a megaphone and a growth chart on one studio table" }}
                        sizes="100vw" />
                </div>
            </div>
        </div>
    );
};

export default ServiceFourBanner;