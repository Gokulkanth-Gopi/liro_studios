"use client";
import DesignStudioPortfolioCard from './subComponents/DesignStudioPortfolioCard';
import type { PortfolioDT } from '@/data/portfolioData';
import eventStoriesBrand from '../../../public/assets/img/portfolio/event-Stories_04.jpg';
import eventStoriesLogos from '../../../public/assets/img/portfolio/event-Stories_05.jpg';
import hasthamProcess from '../../../public/assets/img/project-img/Grid Tumblr Banner.png';
import liroServices from '../../../public/assets/img/Portfolio - Banner Img/Website-Assets.jpg';

/* Real Liro work shown on the Social Media Marketing page */
const campaigns: PortfolioDT[] = [
  {
    id: 1,
    image: eventStoriesBrand,
    categories: ['Branding', 'Social Media'],
    title: 'Event Stories',
    link: '/BrandingService',
  },
  {
    id: 2,
    image: hasthamProcess,
    categories: ['Logo Design', 'Illustration'],
    title: 'Hastham Naturals',
    link: '/BrandingService',
  },
  {
    id: 3,
    image: liroServices,
    categories: ['Social Media', 'Content'],
    title: 'Liro Service Creatives',
    link: '/ContentProductionService',
  },
  {
    id: 4,
    image: eventStoriesLogos,
    categories: ['Logo System', 'Branding'],
    title: 'Event Stories Logo Suite',
    link: '/BrandingService',
  },
];

const SocialMediaMarketingPortfolio = () => {
  return (
    <div className="des-portfolio-area pb-160" id="campaigns">
      <div className="container container-1750">
        <div className="row">
          <div className="col-xl-12">
            <div className="des-portfolio-wrap">
              {campaigns.map((item) => (
                <DesignStudioPortfolioCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaMarketingPortfolio;
