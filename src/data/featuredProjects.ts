import { ProjectsDT } from '@/types/project-d-t';
import hasthamNaturals from '../../public/assets/img/client-projects/hastham-naturals.webp';
import pgAssociates from '../../public/assets/img/client-projects/pg-associates.webp';
import iLovPetz from '../../public/assets/img/client-projects/i-lov-petz.webp';
import nextgenRobotics from '../../public/assets/img/client-projects/nextgen-robotics.webp';
import eventStories from '../../public/assets/img/client-projects/event-stories.webp';
import sdDecors from '../../public/assets/img/client-projects/sd-decors.webp';
import ragaa from '../../public/assets/img/client-projects/ragaa.webp';
import shireenGlitz from '../../public/assets/img/client-projects/shireen-glitz.webp';
import nurMaa from '../../public/assets/img/client-projects/nur-maa.webp';
import vedhusOrganic from '../../public/assets/img/client-projects/vedhus-organic.webp';
import youthRepublicParty from '../../public/assets/img/client-projects/youth-republic-party.webp';

// Every client with a 4:5 image. The Social Media page picks from this list
// by position, so add new clients at the end.
export const featuredProjects: ProjectsDT[] = [
    {
        id: 1,
        title: "Hastham Naturals",
        image: hasthamNaturals,
        categories: ["Branding", "Packaging"],
        link: "/services/branding",
    },
    {
        id: 2,
        title: "NextGen Robotics Academy",
        image: nextgenRobotics,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 3,
        title: "Event Stories",
        image: eventStories,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 4,
        title: "PG Associates",
        image: pgAssociates,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 5,
        title: "I Lov Petz",
        image: iLovPetz,
        categories: ["Branding", "Digital Design"],
        link: "/services/branding",
    },
    {
        id: 6,
        title: "SD Decors & Events",
        image: sdDecors,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 7,
        title: "Nur-Maa",
        image: nurMaa,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 8,
        title: "Shireen Glitz",
        image: shireenGlitz,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 9,
        title: "Vedhu's Organic",
        image: vedhusOrganic,
        categories: ["Branding", "Packaging"],
        link: "/services/branding",
    },
    {
        id: 10,
        title: "Ragaa",
        image: ragaa,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
    {
        id: 11,
        title: "Youth Republic Party",
        image: youthRepublicParty,
        categories: ["Branding", "Logo Design"],
        link: "/services/branding",
    },
];

// Home page "Featured Projects", two per row, each row in one colour family:
// maroon, green, then light pink and cream.
export const homeProjects: ProjectsDT[] = [
    "Hastham Naturals", "Event Stories",
    "SD Decors & Events", "Vedhu's Organic",
    "Ragaa", "Shireen Glitz",
].flatMap((title) => featuredProjects.filter((p) => p.title === title));
