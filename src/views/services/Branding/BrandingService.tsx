"use client"
import { fadeAnimation, portfolioItemPinAnimation, startWhenIdle } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import { useGSAP } from '@gsap/react';
import BrandingServiceGalleryTwo from '@/components/gallery/BrandingServiceGalleryTwo';
import BrandingServicePortfolio from '@/components/service/BrandingService/BrandingServicePortfolio';
import BrandingServiceOverview from '@/components/service/BrandingService/BrandingServiceOverview';
import BrandingServiceGallery from '@/components/gallery/BrandingServiceGallery';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import ServiceFaq from '@/components/service/ServiceFaq/ServiceFaq';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';
import MainFooter from '@/layouts/footers/MainFooter';
import BrandingFlipbook from '@/components/service/BrandingService/BrandingFlipbook';
 

const BrandingService = () => {
    // Initialize custom cursor and background styles
    useCursorAndBackground({ customClass: "tp-magic-cursor" });

    // Enable smooth scroll animations
    useScrollSmooth();

    useGSAP(() => startWhenIdle(() => {
        portfolioItemPinAnimation();
        fadeAnimation();
    }));

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red">
                <div id="ball"></div>
            </div>

            {/* Global Components */}
            <BackToTop />
            <HomeMainHeader />

            <div id="smooth-wrapper">
                <div id="smooth-content">
                    {/* Main Content Sections */}
                    <main id="main">
                        <BrandingServiceOverview />
                        <BrandingServiceGallery />
                        <BrandingServicePortfolio />
                        <BrandingServiceGalleryTwo />
                        <BrandingFlipbook />
                        <ServiceFaq path="/services/branding" />
                        <ExploreServices currentPath="/services/branding" />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default BrandingService;