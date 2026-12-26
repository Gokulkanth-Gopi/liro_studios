/**
 * Questions and answers near the end of every service page. Built on <details>,
 * so all answers are in the page's HTML and it works without JavaScript.
 */
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { pageSeo } from '@/config/seo';
import { serviceFaqs, type Faq, type ServicePath } from '@/data/faqs';
import './service-faq.scss';

const ServiceFaq = ({ path }: { path: string }) => {
    const faqs: Faq[] | undefined = serviceFaqs[path as ServicePath];
    if (!faqs) return null;

    return (
        <section className="sd-page sd-section sd-faq" aria-labelledby="service-faq">
            <div className="sd-container">
                <div className="sd-faq-grid">
                    <div className="tp_fade_anim">
                        <span className="sd-eyebrow">Good to know</span>
                        <h2 className="sd-h2" id="service-faq">
                            {pageSeo[path as ServicePath].name} <span className="sd-gradient-text">questions</span>
                        </h2>
                    </div>
                    <div className="sd-faq-list tp_fade_anim" data-delay=".3">
                        {faqs.map((faq, i) => (
                            <details key={faq.question} open={i === 0}>
                                <summary>
                                    <h3 className="sd-h3">{faq.question}</h3>
                                    <Plus aria-hidden="true" />
                                </summary>
                                <div className="sd-faq-answer">
                                    <p className="sd-text">{faq.answer}</p>
                                    {faq.link && <Link href={faq.link.href}>{faq.link.label}</Link>}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ServiceFaq;
