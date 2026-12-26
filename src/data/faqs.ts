/**
 * Questions and answers shown on the FAQ page and near the end of each service
 * page. Answers open with the direct answer, then add detail. Keep them in step
 * with what the service pages promise, and don't add prices, numbers or client
 * claims that aren't confirmed.
 */
export type Faq = {
    question: string;
    answer: string;
    /** Optional follow-on page. */
    link?: { label: string; href: string };
};

export const generalFaqs: Faq[] = [
    {
        question: 'How long does it take to get started?',
        answer: 'We can typically kick off a project within 1 to 2 weeks of finalizing our agreement. The exact timing depends on resource availability and how quickly we can complete the initial discovery phase and align on project specifications.',
    },
    {
        question: 'What is your typical working process?',
        answer: 'Our process follows four key phases: discovery & analysis, strategy & UX prototyping, visual design & implementation, and rigorous QA testing followed by launch. We prioritize transparency, feedback loops, and regular status check-ins.',
    },
    {
        question: 'How do you usually start new collaborations?',
        answer: 'Every new collaboration begins with an initial consultation to understand your business goals. We then perform a detailed analysis of your requirements to provide a tailored proposal outlining scope, timelines, and pricing before initiating kickoff.',
    },
    {
        question: 'What’s the average project duration?',
        answer: 'Most branding and standard website projects take between 4 to 8 weeks, while complex digital products or custom applications can range from 3 to 6 months depending on requirements, features, and target integrations.',
    },
    {
        question: 'Can we start the design without wireframes?',
        answer: 'While we strongly recommend wireframing to establish structural hierarchy and user experience, we can adapt to your needs if you have existing design guidelines. However, starting with wireframes ensures a smoother visual design process.',
    },
    {
        question: 'What does Liro Studios do?',
        answer: 'Liro Studios is a digital marketing and creative agency. One team handles branding, digital marketing, social media, content production, web design, motion graphics, paid ads, photography, videography and business analytics.',
        link: { label: 'See all services', href: '/services' },
    },
    {
        question: 'Where is Liro Studios based?',
        answer: 'Liro Studios is based in Salem, Tamil Nadu, India. You can reach us by phone or WhatsApp on +91 87787 96477, or by email at contact@lirostudios.com.',
        link: { label: 'Contact us', href: '/contact' },
    },
];

export const serviceFaqs = {
    '/services/digital-marketing': [
        {
            question: 'What is included in digital marketing at Liro Studios?',
            answer: 'Our digital marketing covers technical SEO, pay-per-click ads, conversion rate optimization and email automation. We plan the four together, so search, ads, landing pages and follow-up emails all work toward the same goal.',
        },
        {
            question: 'Should I start with SEO or paid ads?',
            answer: 'Start with ads if you need enquiries soon, and with SEO if you want steady traffic you don’t pay for per click. Ads can bring visitors as soon as a campaign is live, while SEO builds up over months. Many businesses run both.',
            link: { label: 'About our ad campaigns', href: '/services/ad-marketing' },
        },
        {
            question: 'How much should I spend on ads?',
            answer: 'It depends on what a customer is worth to you and how many you need. The budget calculator on this page lets you try different numbers. The results are estimates; we agree a real budget with you after looking at your business.',
        },
        {
            question: 'How will I know if it is working?',
            answer: 'We agree the numbers that matter first, such as leads, sales or cost per enquiry, then set up tracking and report against them. You can always see what is running, what it costs and what it brings in.',
            link: { label: 'About analytics and dashboards', href: '/services/business-analytics' },
        },
    ],
    '/services/branding': [
        {
            question: 'What does a branding project include?',
            answer: 'A branding project covers brand strategy, a visual identity system, typography and colour, and brand guidelines. You get a logo and also the rules for using it, so your brand looks the same on packaging, social media and your website.',
        },
        {
            question: 'What is the difference between a logo and a brand identity?',
            answer: 'A logo is one mark. A brand identity is the whole system around it: colours, type, layouts, imagery and how they work together. The identity is what makes people recognise you even when the logo isn’t there.',
        },
        {
            question: 'How long does branding take?',
            answer: 'Most branding projects take 4 to 8 weeks. The time depends on how many items you need designed and how quickly feedback comes back at each stage.',
        },
        {
            question: 'Can you redesign the brand I already have?',
            answer: 'Yes. We start by looking at what your customers already recognise, keep the parts that work and rebuild the rest as a consistent system.',
            link: { label: 'Tell us about your brand', href: '/contact' },
        },
    ],
    '/services/social-media-marketing': [
        {
            question: 'What does social media marketing include?',
            answer: 'It includes content strategy, content creation, community management, influencer marketing, campaigns and paid social. Our team plans, shoots, designs, writes and schedules the posts, then replies to people and reports on results every month.',
        },
        {
            question: 'Which platforms do you manage?',
            answer: 'We work on Instagram, Facebook, LinkedIn, YouTube and WhatsApp. We don’t post the same thing everywhere; each platform gets content made for how people use it.',
        },
        {
            question: 'How is this different from social media optimization?',
            answer: 'Marketing is the ongoing work: creating posts, running campaigns and talking to your audience. Optimization improves what you already have, such as your profile, keywords, formats and posting times, so more people find it.',
            link: { label: 'About social media optimization', href: '/services/social-media-optimization' },
        },
        {
            question: 'Do I approve posts before they go live?',
            answer: 'Yes. Content pillars and the posting calendar are agreed with you first, so you know what is going out and when.',
        },
    ],
    '/services/content-production': [
        {
            question: 'What kinds of content do you produce?',
            answer: 'We produce video, SEO copywriting, social posts, graphic design and photography, along with the content strategy behind them. Typical pieces are brand films, reels, product demos, blogs, landing page copy, carousels and infographics.',
        },
        {
            question: 'Is everything made in-house?',
            answer: 'Yes. Our own writers, designers and filmmakers script, shoot, write and design the content, which keeps the style consistent from one piece to the next.',
        },
        {
            question: 'Can one shoot be used for several channels?',
            answer: 'Yes, that is what we call repurposing. One main film, shoot or article is cut into reels, posts, stills and short copy, each sized for the channel it goes on.',
        },
        {
            question: 'Do you help decide what to post?',
            answer: 'Yes. We begin with audience research, keyword mapping and a look at your competitors, then build a content calendar with formats, channels and success metrics.',
            link: { label: 'About social media marketing', href: '/services/social-media-marketing' },
        },
    ],
    '/services/web-design': [
        {
            question: 'What is included in a website project?',
            answer: 'A website project includes research, UI/UX design, responsive development, testing across devices and launch. We build business websites, landing pages and online stores, and we can look after the site once it is live.',
        },
        {
            question: 'How long does a website take to build?',
            answer: 'A standard website usually takes 4 to 8 weeks. Complex products and custom applications can take 3 to 6 months, depending on the features and integrations you need.',
        },
        {
            question: 'Will my website work on phones and show up on Google?',
            answer: 'Yes. Every build is responsive and SEO-ready: clean code, fast pages, proper headings and page descriptions. That gives search engines what they need, though no one can promise a particular ranking.',
        },
        {
            question: 'Do you maintain the site after launch?',
            answer: 'Yes. Care and maintenance covers updates, monitoring and improvements after launch.',
            link: { label: 'Discuss your website', href: '/contact' },
        },
    ],
    '/services/social-media-optimization': [
        {
            question: 'What is social media optimization?',
            answer: 'Social media optimization, or SMO, means improving your profiles and posts so more people find and follow you without paid ads. It covers bios, links, visuals, keywords, hashtags, posting times and content formats.',
        },
        {
            question: 'What do you check in a social media audit?',
            answer: 'We review your profiles, your content and your competitors. The audit shows what is holding your reach back and what to fix first.',
        },
        {
            question: 'Do I need to pay for ads as well?',
            answer: 'No. SMO is about organic reach, so it works without ad spend. If you want faster results, paid campaigns can run alongside it.',
            link: { label: 'About paid campaigns', href: '/services/ad-marketing' },
        },
        {
            question: 'How do you report progress?',
            answer: 'You get a clear monthly report on reach, engagement and growth, along with what we tested and what we plan to change next.',
        },
    ],
    '/services/motion-graphics': [
        {
            question: 'What are motion graphics used for?',
            answer: 'Motion graphics turn logos, text, products and ideas into short animations. Brands use them for explainer videos, logo reveals, social posts, product visuals, ads and small animations on websites and apps.',
        },
        {
            question: 'Can you animate my existing logo?',
            answer: 'Yes. A logo animation is a short reveal made from your current mark, for use in videos, reels, presentations and your website. A vector file such as AI, EPS or SVG gives the best result.',
        },
        {
            question: 'What does the process look like?',
            answer: 'There are four steps: concept, storyboard, animation and delivery. You approve the script and the frame-by-frame plan before we start animating, so there are no surprises at the end.',
        },
        {
            question: 'Which formats will I receive?',
            answer: 'Final files are exported for every channel you need, from vertical reels to wide video, and as Lottie files for websites and apps.',
            link: { label: 'About content production', href: '/services/content-production' },
        },
    ],
    '/services/ad-marketing': [
        {
            question: 'Which ad platforms do you work with?',
            answer: 'We run Google Ads, including Search, Shopping and Performance Max, and Meta Ads on Facebook and Instagram. We also set up retargeting to bring back people who visited but didn’t buy or enquire.',
        },
        {
            question: 'Do you make the ad creatives too?',
            answer: 'Yes. Our team designs the static, video and carousel ads, then tests headlines, visuals and offers to see which ones perform.',
        },
        {
            question: 'How often are campaigns improved?',
            answer: 'Campaigns are tested and reported on weekly. We move spend toward the campaigns with the best return and stop what isn’t working.',
        },
        {
            question: 'How do you track results?',
            answer: 'We set up the pixel, analytics and conversion tracking before launch, so you can see which ad led to a call, form or sale.',
            link: { label: 'About business analytics', href: '/services/business-analytics' },
        },
    ],
    '/services/photography-videography': [
        {
            question: 'What kinds of shoots do you do?',
            answer: 'We shoot product photography, brand films, corporate headshots, events and social video. Coverage can be photo, film or both on the same day.',
        },
        {
            question: 'Can you shoot at our location?',
            answer: 'Yes. Shoots happen on set or on location. The shot list, place, people and schedule are planned with you before the day.',
        },
        {
            question: 'Is editing included?',
            answer: 'Yes. Post-production covers editing, colour grading, retouching and sound, and the final files are delivered in the formats you need.',
        },
        {
            question: 'How do I prepare for a shoot?',
            answer: 'Tell us the goal, the audience, any styles you like and where the pictures or video will be used. We turn that into a shot list and let you know what to have ready.',
            link: { label: 'Book a shoot', href: '/contact' },
        },
    ],
    '/services/business-analytics': [
        {
            question: 'What does business analytics include?',
            answer: 'It includes analytics setup, custom dashboards, marketing attribution and customer insights. We connect your data sources and turn them into reports your team can read and act on.',
        },
        {
            question: 'Can you set up GA4 for my website?',
            answer: 'Yes. We set up GA4, tag management and event tracking, then check that calls, forms and sales are recorded correctly.',
        },
        {
            question: 'What is marketing attribution?',
            answer: 'Attribution shows which channels and campaigns led to a sale or enquiry. It helps you decide where to spend more and where to stop.',
            link: { label: 'About ad campaigns', href: '/services/ad-marketing' },
        },
        {
            question: 'Do I need technical knowledge to use the dashboards?',
            answer: 'No. Dashboards are built to be easy to read, with the numbers each team needs and nothing extra.',
        },
    ],
} satisfies Record<string, Faq[]>;

export type ServicePath = keyof typeof serviceFaqs;
