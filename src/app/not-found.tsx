import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
    title: "Page not found | Liro Studios",
    robots: { index: false, follow: true },
};

export default function NotFound() {
    return (
        <main id="main" style={{ height: '100vh', overflow: 'hidden' }}>
            <div className="tp-error-area h-100 d-flex align-items-center">
                <div className="container">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="tp-error-wrapper text-center">
                                <div className="tp-error-thumb">
                                    <Image 
                                        src="/assets/img/misc/404.webp" 
                                        alt="" 
                                        width={1024} 
                                        height={441}
                                        style={{ height: 'auto', width: 'auto', filter: 'none !important' }}
                                    />
                                </div>
                                <div className="tp-error-content">
                                    <h1 className="tp-error-title mt-10 mb-10">404 - Page Not Found</h1>
                                    <p className='mb-10 mt-10'>Oops! The page you are looking for does not exist.</p>
                                    <Link className="tp-btn mt-10" href="/">Back To Home</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}