# Liro Studios: SEO, GEO and production report

26 December 2026. All results come from a production build on this machine unless stated. Nothing has been deployed, committed or pushed.

## Fix first: the live domain is down

`https://lirostudios.com`, `https://www.lirostudios.com` and the `http://` address all return **503 Service Unavailable**. `https://lirostudios.netlify.app` works.
Google cannot index a site that answers 503, so none of the work below counts until this is fixed in the hosting panel (restart the Node app, check its error log and Node version, then deploy this build).

## Results

Lighthouse, before and after (one run per page):

| Page | Phone before | Phone after | Desktop before | Desktop after |
|---|---|---|---|---|
| Home | 31 | **58** | 62 | **97** |
| Services | 69 | **87** | 99 | **100** |
| Web design | 81 | **89** | 99 | **99** |
| Motion graphics | 72 | **87** | not run | not run |
| Contact | 85 | **91** | not run | not run |

After: accessibility 100 and SEO 100 on every page above. Best practices 93 to 100.

Core Web Vitals:

| Measure | Target | Lighthouse phone (estimate) | Measured, slow 4G and 4x slower processor |
|---|---|---|---|
| LCP, main content visible | 2.5 s | **3.5 to 4.0 s, misses** | 1.1 to 1.5 s first visit, 0.3 s repeat visit |
| INP, reaction to a tap | 200 ms | not measured by Lighthouse | 40 ms; 104 ms while the 3D room builds (menu taps only) |
| CLS, layout jumping | 0.1 | 0 to 0.011 | 0 to 0.001 |

The two LCP figures differ because Lighthouse calculates its number, while the second was timed in a throttled browser. That test used a local server, so real visitors also wait for the hosting. Search Console will show the real figures about a month after launch.

**Home on phones stays at 58** because building the 3D studio takes processor time (blocking time 17.3 s before, 2.1 s now). The room is now built in small steps after the page has loaded, so scrolling and taps keep working. A higher score would need a simpler 3D scene or a still picture on phones, which changes the design.

## 1. SEO

- Clear addresses such as `/services/web-design`. Every old address redirects in one step (308).
- 16 pages with a unique title (up to 59 characters), unique description (up to 158), canonical, social sharing data and exactly one H1.
- Sitemap (16 pages), robots.txt, breadcrumbs, web manifest, new favicon and app icons. The 404 page returns a real 404.
- Footer and client list are now in the HTML the server sends, so crawlers can read them.
- Crawl: 16 pages, 51 links and 188 files, 0 broken. 0 images without an alt attribute.
- No meta keywords tag: Google ignores it.

## 2. GEO (AI search)

| Check | Status |
|---|---|
| AI crawlers allowed in robots.txt | Yes |
| Name, address, phone and email the same in the site data and markup | Yes |
| Direct-answer questions on service pages | Yes, 4 on each of the 10 pages |
| General FAQ page | Yes, 7 questions |
| Structured data: business, website, page, breadcrumb, service, FAQ | Yes, valid JSON, no broken references |
| FAQ markup matches visible text | Yes |
| Reviews, awards or ratings in the markup | None, because none were supplied |
| Case studies with real numbers | Missing, needs your data |
| Google Business Profile | Not checked, needs your account |

No tool can promise a mention in ChatGPT, Gemini or Google AI answers.

## 3. Images

- `public` folder: 147 MB down to 18 MB. 24 PNG files became WebP: 12.7 MB down to 1.4 MB.
- 1,105 unused files were moved, not deleted, to `image-originals/` on this computer. Git ignores that folder, so it will not be in the repository.
- AVIF/WebP and phone-sized versions are served automatically. Videos load only when near the screen.
- Small AI sparkle marks were removed from two images.
- Still open: the services banner background is a low-resolution file, which keeps Best Practices at 93 on phones there.

## 4. Performance

- Home page download on phones: 1,929 KB down to 927 KB. Repeat visit: about 57 to 71 KB.
- Main stylesheets: about 1.4 MB down to 262 KB before compression. Page styles were compared before and after across 15 pages, both themes and two widths: 0 differences.
- Fonts are served from the site itself. 17 unused packages and about 105 unused source files removed.

## 5. Security

- Next.js updated to 16.5.3. `npm audit`: 0 known vulnerabilities.
- Added: content security policy, HSTS, nosniff, frame protection, referrer and permissions policies.
- No API keys or passwords matched a pattern search of the repository.
- The security policy still allows inline scripts, which Next.js needs on pre-built pages.

## 6. Production status

| Check | Result |
|---|---|
| Type check, production build | Pass |
| Lint | 0 errors, 197 warnings. The command was broken by Next.js 16 and now works |
| Browser errors on 16 pages, phone and desktop, light and dark | None |
| Sideways scrolling | None at 390 and 1440 px |
| Automatic accessibility test on 16 pages | Pass. One warning (menu on Content Production, light theme) was checked by eye and is a false alarm |
| Menu by keyboard, FAQ, street map, contact form checks | Pass |
| Real phones, Safari, Firefox, screen readers | **Not tested** |
| Live hosting, HTTPS redirect | **Not testable while the domain returns 503** |

**The code is ready to deploy. The live site is not ready until the 503 is fixed.**

## What you need to do

1. Fix the 503, deploy this build, and turn on the HTTP to HTTPS redirect in the hosting panel.
2. Set the values in `.env.example` in the hosting panel, then rebuild. All are optional.
3. Add the site to Google Search Console and Bing Webmaster Tools and submit `https://lirostudios.com/sitemap.xml`.
4. Create or claim the Google Business Profile with the same name, phone and city as the site.
5. Keep one main address. If the Netlify copy stays online, its canonical tags already point to the main domain.

Analytics (GA4, Tag Manager, Clarity) is built in but off, and asks visitors for consent. **Before you turn it on, update the privacy policy**: it currently says no analytics are used.

## Please confirm

- "Over 10 years of experience" and "2500+" on the Social Media Marketing page: are these true? I left them as they were.
- The new FAQ answers on the service pages. The project timings in them repeat what your FAQ page already said (4 to 8 weeks for branding and websites).
- The contact form opens the visitor's email app or WhatsApp. It does not store enquiries, so some may be lost. A form service or server mail account would fix that.
