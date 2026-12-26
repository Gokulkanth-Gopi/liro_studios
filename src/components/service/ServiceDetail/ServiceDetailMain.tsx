"use client"
/**
 * Shell for the individual service pages. Each service has its own layout
 * (see servicePagesData.ts -> layout); header, footer, smooth scrolling and
 * reveal animations are shared.
 */
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import { useGSAP } from '@gsap/react';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import { getServicePage, ServicePageLayout, ServicePageSlug, ServicePageData } from '@/data/servicePagesData';
import EditorialLayout from './layouts/EditorialLayout';
import BrowserLayout from './layouts/BrowserLayout';
import FeedLayout from './layouts/FeedLayout';
import SpotlightLayout from './layouts/SpotlightLayout';
import ArcLayout from './layouts/ArcLayout';
import GalleryLayout from './layouts/GalleryLayout';
import DashboardLayout from './layouts/DashboardLayout';

const layouts: Record<ServicePageLayout, React.ComponentType<{ page: ServicePageData }>> = {
    editorial: EditorialLayout,
    browser: BrowserLayout,
    feed: FeedLayout,
    spotlight: SpotlightLayout,
    arc: ArcLayout,
    gallery: GalleryLayout,
    dashboard: DashboardLayout,
};

const ServiceDetailMain = ({ slug }: { slug: ServicePageSlug }) => {
    const page = getServicePage(slug);
    const Layout = layouts[page.layout];

    useCursorAndBackground();
    useScrollSmooth();

    useGSAP(() => {
        const timer = setTimeout(() => fadeAnimation(), 100);
        return () => clearTimeout(timer);
    });

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red-2">
                <div id="ball"></div>
            </div>

            <BackToTop />
            <HomeMainHeader />
            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main id="main" className={`sd-page sd-layout-${page.layout}`}>
                        <Layout page={page} />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default ServiceDetailMain;
