import UniqueAICopyright from './subComponents/MainFooterCopyright';
import { FacebookSvg, InstagramSvg, LinkedinSvg, WhatsAppSvg, EmailSvg, FooterShape } from '@/svg';
import Link from 'next/link';
import './footer.scss';

const socials = [
    { href: 'https://instagram.com/liro_studios', label: 'Visit our Instagram profile', Icon: InstagramSvg, external: true },
    { href: 'https://www.linkedin.com/company/liro-medias', label: 'Visit our LinkedIn profile', Icon: LinkedinSvg, external: true },
    { href: 'https://www.facebook.com/profile.php?id=61577393215357', label: 'Visit our Facebook profile', Icon: FacebookSvg, external: true },
    { href: 'https://wa.me/918778796477', label: 'Chat with us on WhatsApp', Icon: WhatsAppSvg, external: true },
    { href: 'mailto:contact@lirostudios.com', label: 'Send us an email', Icon: EmailSvg, external: false },
];

const MainFooter = () => {
    return (
        <footer>
            <div className="ai-footer-area liro-footer p-relative">
                <div className="container container-1230">
                    <div className="liro-footer-grid">
                        {/* Brand statement */}
                        <div className="liro-footer-brand tp_fade_anim" data-delay=".3">
                            <h2 className="ai-footer-widget-title liro-footer-statement">
                                We build <br />
                                iconic <br />
                                <span className="p-relative d-inline-block">
                                    digital brands
                                    <FooterShape />
                                </span>
                            </h2>
                        </div>

                        {/* Menu */}
                        <div className="liro-footer-col tp_fade_anim" data-delay=".4">
                            <h3 className="ai-footer-widget-title-sm">Menu</h3>
                            <ul className="liro-footer-list">
                                <li><Link href="/">Home</Link></li>
                                <li><Link href="/service">Services</Link></li>
                                <li><Link href="/faq-light">FAQ</Link></li>
                                <li><Link href="/contact">Contact</Link></li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div className="liro-footer-col tp_fade_anim" data-delay=".5">
                            <h3 className="ai-footer-widget-title-sm">Say Hello</h3>
                            <ul className="liro-footer-list liro-footer-contact">
                                <li><Link href="mailto:contact@lirostudios.com">contact@lirostudios.com</Link></li>
                                <li><Link href="tel:+918778796477">+91 87787 96477</Link></li>
                                <li><span className="liro-footer-address">Salem, Tamil Nadu, India</span></li>
                            </ul>
                        </div>

                        {/* Socials + legal */}
                        <div className="liro-footer-col tp_fade_anim" data-delay=".6">
                            <h3 className="ai-footer-widget-title-sm">Socials</h3>
                            <div className="ai-footer-social-container">
                                {socials.map(({ href, label, Icon, external }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        aria-label={label}
                                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                    >
                                        <Icon />
                                    </Link>
                                ))}
                            </div>
                            <nav className="liro-legal-links liro-footer-legal" aria-label="Legal">
                                <Link href="/privacy-policy">Privacy Policy</Link>
                                <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
                            </nav>
                        </div>
                    </div>
                </div>
            </div>

            <UniqueAICopyright />
        </footer>
    );
};

export default MainFooter;
