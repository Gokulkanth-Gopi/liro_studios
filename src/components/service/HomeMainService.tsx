import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import megaphone from "../../../public/assets/img/services-3d/megaphone.webp";
import brandkit from "../../../public/assets/img/services-3d/brandkit.webp";
import phone from "../../../public/assets/img/services-3d/phone.webp";
import camera from "../../../public/assets/img/services-3d/camera.webp";
import browser from "../../../public/assets/img/services-3d/browser.webp";
import "./home-services.scss";

const SERVICES: { title: string; text: string; href: string; image: StaticImageData; tone: string }[] = [
    { title: "Digital marketing", text: "SEO, paid ads and campaigns planned around revenue.", href: "/DigitalMarketingService", image: megaphone, tone: "sky" },
    { title: "Branding", text: "Logos, colours and guidelines people remember you by.", href: "/BrandingService", image: brandkit, tone: "leaf" },
    { title: "Social media", text: "Strategy, posts and community on every platform.", href: "/SocialMediaMarketingService", image: phone, tone: "indigo" },
    { title: "Content production", text: "Video, photos and copy, all made in-house.", href: "/ContentProductionService", image: camera, tone: "blue" },
    { title: "Web design", text: "Fast websites built to turn visitors into customers.", href: "/WebDesignService", image: browser, tone: "mint" },
];

const HomeMainService = () => (
    <section id="down" className="liro-services">
        <div className="container container-1250">
            <div className="liro-services-head">
                <h2>Everything your brand needs, made under one roof</h2>
                <Link href="/service">View all services</Link>
            </div>
            <ul className="liro-services-grid">
                {SERVICES.map((s) => (
                    <li key={s.href} className={`liro-service-card is-${s.tone}`}>
                        <div className="liro-service-copy">
                            <h3><Link href={s.href}>{s.title}</Link></h3>
                            <p>{s.text}</p>
                        </div>
                        <Image src={s.image} alt="" sizes="(max-width: 767px) 90vw, (max-width: 1199px) 50vw, 600px" />
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default HomeMainService;
