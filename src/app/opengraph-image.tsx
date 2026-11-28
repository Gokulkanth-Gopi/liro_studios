import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

/* Link-preview image used when the site is shared (WhatsApp, LinkedIn, X, Facebook…). */

export const alt = 'Liro Studios — 360° digital marketing & creative agency';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
    const logo = await readFile(path.join(process.cwd(), 'public/assets/img/logo/logo.png'));
    const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '70px 80px',
                    background: 'radial-gradient(circle at 80% 90%, rgba(123,92,255,0.55), transparent 55%), radial-gradient(circle at 10% 0%, rgba(105,196,91,0.35), transparent 50%), #0e0f11',
                    color: '#ffffff',
                    fontFamily: 'sans-serif',
                }}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} width={330} height={88} alt="" />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em', display: 'flex', flexWrap: 'wrap' }}>
                        <span>360°&nbsp;</span>
                        <span style={{ color: '#69c45b' }}>Digital Marketing</span>
                        <span>&nbsp;&amp; Creative Agency</span>
                    </div>
                    <div style={{ marginTop: 26, fontSize: 30, color: 'rgba(255,255,255,0.7)' }}>
                        Branding · Social Media · Content · Web Design · Ads · Photography
                    </div>
                </div>
                <div style={{ fontSize: 26, color: 'rgba(255,255,255,0.55)' }}>lirostudios.com · Salem, Tamil Nadu</div>
            </div>
        ),
        size,
    );
}
