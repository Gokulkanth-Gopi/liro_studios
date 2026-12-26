"use client"
import { fadeAnimation, imageRevealAnimation, startWhenIdle } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import { useGSAP } from '@gsap/react';
import ServiceProcessArea from '@/components/process/ServiceProcessArea';
import ServiceMainBanner from '@/components/hero-banner/ServiceMain';
import ServiceBanner from '@/components/banner/ServiceBanner';
import InnerServiceMain from '@/components/service/InnerServiceMain';
import ServiceSolution from '@/components/service/ServiceSolution';
import ServiceMainBrand from '@/components/brand/ServiceMainBrand';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import InnerPageHeader from '@/layouts/headers/HomeMainHeader';
import DigitalMarketingFooter from '@/layouts/footers/MainFooter';
import dynamic from 'next/dynamic';
const Clients = dynamic(() => import('@/components/banner/Clients'));
 

const ServiceMain = () => {
    // Initialize custom cursor and background styles
    useCursorAndBackground();

    // Enable smooth scroll animations
    useScrollSmooth();

    useGSAP(() => startWhenIdle(() => {
        imageRevealAnimation();
        fadeAnimation();
    }));

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red-2">
                <div id="ball"></div>
            </div>

            {/* Global Components */}
            <BackToTop />
            <InnerPageHeader />
            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main id="main">
                        <ServiceMainBanner />
                        <ServiceBanner />
                        <ServiceSolution />
                        <div className="tp-service-4-padding-area">
                            <InnerServiceMain />
                            <ServiceMainBrand />
                        </div>
                        <ServiceProcessArea />
                        <Clients />
                    </main>
                    <DigitalMarketingFooter />
                </div>
            </div>
        </>
    );
};

export default ServiceMain;