/** Social services, each with its own picture. Community Management and Paid Social are
 * built from images the site already had; the rest are one matching image series. */
import Image from 'next/image';
import strategy from '../../../../public/assets/img/social-media/content-strategy.webp';
import creation from '../../../../public/assets/img/social-media/content-creation.webp';
import campaigns from '../../../../public/assets/img/social-media/social-campaigns.webp';
import ragaaScreen from '../../../../public/assets/img/social-media/ragaa-screen.webp';
import cafe from '../../../../public/assets/img/social-media/cafe-blur.webp';
import influencer from '../../../../public/assets/img/social-media/influencer-marketing.webp';
import pgAd from '../../../../public/assets/img/social-media/pg-associates-ad.webp';
import adReport from '../../../../public/assets/img/social-media/ad-report-card.webp';

/** Phone showing our client Ragaa's post, with the comments it brings in. */
const CommunityScene = () => (
    <div className="sm-community">
        <Image src={cafe} alt="" className="sd-img-cover" sizes="(max-width: 991px) 94vw, 720px" />
        <div className="sm-community-phone">
            <Image src={ragaaScreen} alt="Phone showing a dancer in a post on the Ragaa account" sizes="(max-width: 991px) 40vw, 260px" />
        </div>
        <div className="sm-community-chat" aria-hidden="true">
            <p>So graceful! Loved this post.</p>
            <p className="is-us">Thank you! So happy you liked it.</p>
            <p>Sharing with my friends!</p>
        </div>
    </div>
);

/** Phone showing our client PG Associates' ad, with a report card. */
const PaidScene = () => (
    <div className="sm-community is-paid">
        <Image src={pgAd} alt="" className="sd-img-cover sm-community-bg" sizes="256px" />
        <Image src={pgAd} alt="Hand holding a phone that shows a sponsored PG Associates post" className="sm-community-photo" sizes="(max-width: 991px) 80vw, 520px" />
        <Image src={adReport} alt="" className="sm-paid-report" sizes="220px" />
    </div>
);

const services = [
    { title: 'Content Strategy', text: 'Pillars, formats and a monthly calendar built around what your audience actually engages with.', image: strategy, alt: 'Desk calendar being filled with photo posts', wide: true },
    { title: 'Content Creation', text: 'Shoots, reels, carousels and copy produced in-house, ready for every platform.', image: creation, alt: 'Camera and phone filming a skincare jar in a studio', wide: false },
    { title: 'Social Campaigns', text: 'Launches, festive drives and offers planned end to end, with a clear goal for each.', image: campaigns, alt: 'Megaphone sending out festive photo cards, gifts and marigolds', wide: false },
    { title: 'Community Management', text: 'Comments, DMs and reviews answered in your brand voice, every day.', scene: <CommunityScene />, wide: true },
    { title: 'Influencer Marketing', text: 'Creators matched to your audience, briefed well, and measured on results.', image: influencer, alt: 'Ring light and phone filming an embroidered maroon dress', wide: true },
    { title: 'Paid Social & Reporting', text: 'Targeted Meta and LinkedIn ads, with monthly reports on what worked and what is next.', scene: <PaidScene />, wide: false },
];

const ServiceScenes = () => (
    <ul className="sm-bento">
        {services.map((s) => (
            <li key={s.title} className={`tp_fade_anim ${s.wide ? 'is-wide' : ''}`}>
                <div className="sm-scene">
                    {s.scene ?? <Image src={s.image} alt={s.alt} className="sd-img-cover" sizes="(max-width: 991px) 94vw, 720px" />}
                </div>
                <h3 className="sd-h3">{s.title}</h3>
                <p className="sd-text">{s.text}</p>
            </li>
        ))}
    </ul>
);

export default ServiceScenes;
