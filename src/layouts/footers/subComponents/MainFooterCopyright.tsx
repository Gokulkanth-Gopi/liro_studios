import logo from '../../../../public/assets/img/logo/logo.png';
import darkLogo from '../../../../public/assets/img/logo/logo-dark.png';
import { getCurrentYear } from '@/utils/getCurrentYear';
import Image from 'next/image';
import Link from 'next/link';
 



const MainFooterCopyright = () => {


    return (
        <div 
            className="ai-copyright-area ai-copyright-ptb p-relative liro-copyright"
            style={{ padding: '30px 0' }}
        >
            <div className="container container-1230">
                <div className="row align-items-center">
                    {/* Logo Section */}
                    <div className="col-md-6 col-12">
                        <div className="ai-copyright-logo">
                            <Link href="/">
                                <Image
                                    className="liro-logo-on-dark"
                                    width={140}
                                    src={logo}
                                    alt="Liro Studios"
                                    style={{ height: 'auto' }}
                                />
                                <Image
                                    className="liro-logo-on-light"
                                    width={140}
                                    src={darkLogo}
                                    alt="Liro Studios"
                                    style={{ height: 'auto' }}
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Copyright Section with Back to Top */}
                    <div className="col-md-6 col-12">
                        <div className="ai-copyright-content liro-copyright-content">
                            <p className="liro-copyright-text">
                                Liro Studios © {getCurrentYear()}. All rights reserved.
                                <span className="liro-copyright-links">
                                    <Link href="/privacy-policy">Privacy Policy</Link>
                                    <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
                                </span>
                            </p>
                            <p className="liro-copyright-text liro-credit">
                                Designed and developed by <strong>Zyncweb Solution</strong>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MainFooterCopyright;