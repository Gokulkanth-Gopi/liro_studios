import logo from '../../../../public/assets/img/logo/logo.png';
import darkLogo from '../../../../public/assets/img/logo/logo-dark.webp';
import { getCurrentYear } from '@/utils/getCurrentYear';
import Image from 'next/image';
import Link from 'next/link';

/** Bottom bar: logo with the copyright line under it; studio credit on the right. */
const MainFooterCopyright = () => {
    return (
        <div className="ai-copyright-area liro-copyright">
            <div className="container container-1230">
                <div className="liro-copyright-bar">
                    <div className="liro-copyright-brand">
                        <Link href="/" aria-label="Liro Studios home">
                            <Image className="liro-logo-on-dark" width={140} src={logo} alt="Liro Studios" style={{ height: 'auto' }} />
                            <Image className="liro-logo-on-light" width={140} src={darkLogo} alt="Liro Studios" style={{ height: 'auto' }} />
                        </Link>
                        <p className="liro-copyright-text">Liro Studios © {getCurrentYear()}. All rights reserved.</p>
                    </div>

                    <p className="liro-copyright-text liro-credit">
                        Designed &amp; developed by{' '}
                        <a href="https://zyncweb.dev" target="_blank" rel="noopener">
                            Zyncweb Solutions
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default MainFooterCopyright;
