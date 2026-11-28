"use client";
import { TrendingUp, Target } from 'lucide-react';
import PhoneShowcase from '@/components/shared/PhoneShowcase/PhoneShowcase';
import { marketingWork } from '@/data/showcaseData';

/** Digital Marketing hero — the phone showcase in its "hero" form. */
const DigitalMarketingHero = () => (
    <PhoneShowcase
        variant="hero"
        eyebrow="Digital Marketing"
        title={<>Grow faster with <span className="sd-gradient-text">data-driven</span> marketing</>}
        lead="SEO, paid ads, conversion optimisation and email automation, planned and run as one system, so you can focus on running the business."
        cta={{ label: 'Book a Strategy Call', href: '/contact', ariaLabel: 'Book a free digital marketing strategy call' }}
        badges={[
            { icon: TrendingUp, title: 'Organic reach', sub: 'SEO & content' },
            { icon: Target, title: 'Qualified leads', sub: 'PPC & CRO' },
        ]}
        posts={marketingWork}
    />
);

export default DigitalMarketingHero;
