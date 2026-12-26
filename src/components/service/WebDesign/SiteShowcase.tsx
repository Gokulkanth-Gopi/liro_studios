"use client";
/** "This website is our own work": three things to look at, each with real screenshots. */
import { useState } from 'react';
import Image from 'next/image';
import { Box, MonitorSmartphone, SunMoon } from 'lucide-react';
import set from '../../../../public/assets/img/web-design/home-set.webp';
import lens from '../../../../public/assets/img/web-design/home-lens.webp';
import camera from '../../../../public/assets/img/web-design/home-camera.webp';
import dark from '../../../../public/assets/img/web-design/home.webp';
import light from '../../../../public/assets/img/web-design/home-light.webp';
import phoneHome from '../../../../public/assets/img/web-design/m-home.webp';
import phoneSet from '../../../../public/assets/img/web-design/m-set.webp';
import phoneSocial from '../../../../public/assets/img/web-design/m-social.webp';

const points = [
    { Icon: Box, title: '3D that runs in the browser', text: 'The studio on our home page is a live 3D scene. It moves as you scroll.' },
    { Icon: SunMoon, title: 'Dark and light themes', text: 'Every page is designed twice. Try the switch at the top of this page.' },
    { Icon: MonitorSmartphone, title: 'Made for phones too', text: 'Layouts, type and motion are adjusted for small screens, not just shrunk.' },
];

const SiteShowcase = () => {
    const [active, setActive] = useState(0);

    return (
        <div className="wd-case">
            <ul className="wd-points">
                {points.map(({ Icon, title, text }, i) => (
                    <li key={title}>
                        <button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                            <Icon />
                            <span><b>{title}</b><small>{text}</small></span>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="wd-stage">
                <div className={active === 0 ? 'wd-panel is-on' : 'wd-panel'} aria-hidden={active !== 0}>
                    {[set, lens, camera].map((src, i) => (
                        <div key={src.src} className="wd-scene" style={{ animationDelay: `${i * 3 - 9}s` }}>
                            <Image className="sd-img-cover" src={src} alt={i === 0 ? 'Three moments from the 3D scene on the Liro Studios home page' : ''} sizes="(max-width: 991px) 94vw, 760px" />
                        </div>
                    ))}
                </div>
                <div className={active === 1 ? 'wd-panel is-on' : 'wd-panel'} aria-hidden={active !== 1}>
                    <Image className="sd-img-cover" src={dark} alt="The home page in the dark theme" sizes="(max-width: 991px) 94vw, 760px" />
                    <div className="wd-light"><Image className="sd-img-cover" src={light} alt="The same page in the light theme" sizes="(max-width: 991px) 94vw, 760px" /></div>
                </div>
                <div className={active === 2 ? 'wd-panel wd-phones is-on' : 'wd-panel wd-phones'} aria-hidden={active !== 2}>
                    {[phoneSet, phoneHome, phoneSocial].map((src, i) => (
                        <div key={src.src} className="wd-phone"><div><Image className="sd-img-cover" src={src} alt={i === 1 ? 'Liro Studios pages on phones' : ''} sizes="240px" /></div></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SiteShowcase;
