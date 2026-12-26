import Link from 'next/link';
import { generalFaqs } from '@/data/faqs';

const FaqArea = () => {
    return (
        <div className="app-faq-area p-relative pb-120">
            <div className="container container-1230">
                <div className="row justify-content-center">
                    <div className="col-lg-12">
                        <div className="app-faq-wrap faq-inner-style">
                            <div className="ai-faq-accordion-wrap">
                                <div className="accordion" id="faq-list">
                                    {generalFaqs.map(({ question, answer, link }, i) => (
                                        <div className="accordion-items" key={question}>
                                            <h2 className="accordion-header">
                                                <button
                                                    className={i === 0 ? 'accordion-buttons' : 'accordion-buttons collapsed'}
                                                    type="button"
                                                    data-bs-toggle="collapse"
                                                    data-bs-target={`#faq-${i + 1}`}
                                                    aria-expanded={i === 0}
                                                    aria-controls={`faq-${i + 1}`}
                                                >
                                                    {question} <span className="accordion-icon"></span>
                                                </button>
                                            </h2>
                                            <div
                                                id={`faq-${i + 1}`}
                                                className={i === 0 ? 'accordion-collapse collapse show' : 'accordion-collapse collapse'}
                                                data-bs-parent="#faq-list"
                                            >
                                                <div className="accordion-body">
                                                    <p>
                                                        {answer}
                                                        {link && <> <Link href={link.href}>{link.label}</Link></>}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FaqArea;
