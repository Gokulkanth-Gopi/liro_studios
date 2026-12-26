import { ArrowTwenty } from '@/svg/ArrowIcons';
import { useState } from 'react';

type Field = 'name' | 'email' | 'phone' | 'message';

const EMAIL = 'contact@lirostudios.com';
const WHATSAPP = '918778796477';

const validate = (data: Record<Field, string>) => {
    const errors: Partial<Record<Field, string>> = {};
    if (data.name.trim().length < 2) errors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) errors.email = 'Please enter a valid email address.';
    if (data.phone.replace(/\D/g, '').length < 7) errors.phone = 'Please enter a phone number (at least 7 digits).';
    if (data.message.trim().length < 10) errors.message = 'Tell us a little more (at least 10 characters).';
    return errors;
};

const buildMessage = (d: Record<Field, string>) =>
    `Full name: ${d.name}
Email: ${d.email}
Phone: ${d.phone}

${d.message}`;

const ContactFormArea = () => {
    const [formData, setFormData] = useState<Record<Field, string>>({
        name: '',
        email: '',
        phone: '',
        message: '',
    });
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
    const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
    const [sent, setSent] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const next = { ...formData, [e.target.name]: e.target.value };
        setFormData(next);
        // Re-check a field the visitor has already left, so errors clear as they type
        if (touched[e.target.name as Field]) setErrors(validate(next));
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setTouched((t) => ({ ...t, [e.target.name]: true }));
        setErrors(validate(formData));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const found = validate(formData);
        setErrors(found);
        setTouched({ name: true, email: true, phone: true, message: true });
        const firstInvalid = (Object.keys(found) as Field[])[0];
        if (firstInvalid) {
            document.getElementById(firstInvalid)?.focus();
            return;
        }
        const subject = encodeURIComponent(`Website enquiry from ${formData.name.trim()}`);
        const body = encodeURIComponent(buildMessage(formData));
        globalThis.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
        setSent(true);
        globalThis.dispatchEvent(new CustomEvent('liro:lead'));
    };

    const whatsappHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(buildMessage(formData))}`;

    const fieldProps = (name: Field) => ({
        id: name,
        name,
        value: formData[name],
        onChange: handleChange,
        onBlur: handleBlur,
        'aria-invalid': Boolean(touched[name] && errors[name]),
        'aria-describedby': touched[name] && errors[name] ? `${name}-error` : undefined,
        className: touched[name] && errors[name] ? 'liro-field-invalid' : undefined,
        style: { backgroundColor: '#3F5493', color: '#fff', border: '1px solid rgba(255, 255, 255, 0.2)' },
    });

    const errorText = (name: Field) =>
        touched[name] && errors[name] ? (
            <p className="liro-field-error" id={`${name}-error`} role="alert">{errors[name]}</p>
        ) : null;

    return (
        <div className="tp-contact-form-ptb pb-140">
            <div className="container container-1230">
                <div className="row">
                    <div className="col-lg-6">
                        <div className="tp-contact-form-heading tp_fade_anim mb-50 liro-text-white">
                            <div className="ar-about-us-4-title-box d-flex align-items-center mb-15">
                                <span className="tp-section-subtitle pre liro-text-white">Contact Us</span>
                                <div className="ar-about-us-4-icon liro-text-white">
                                    <ArrowTwenty />
                                </div>
                            </div>
                            <h2 className="tp-section-title lts liro-text-white">
                                Let&apos;s make <br />
                                your brand <br />
                                brilliant!
                            </h2>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="tp-contact-form-wrap">
                            <form id="contact-form" onSubmit={handleSubmit} noValidate>
                                <div className="row">
                                    <div className="col-lg-6">
                                        <div className="tp-contact-form-input mb-20">
                                            <label htmlFor="name" className="liro-text-white">Full name*</label>
                                            <input
                                                {...fieldProps('name')}
                                                type="text"
                                                autoComplete="name"
                                                required
                                            />
                                            {errorText('name')}
                                        </div>
                                    </div>

                                    <div className="col-lg-6">
                                        <div className="tp-contact-form-input mb-20">
                                            <label htmlFor="email" className="liro-text-white">Email address*</label>
                                            <input
                                                {...fieldProps('email')}
                                                type="email"
                                                autoComplete="email"
                                                required
                                            />
                                            {errorText('email')}
                                        </div>
                                    </div>

                                    <div className="col-lg-12">
                                        <div className="tp-contact-form-input mb-20">
                                            <label htmlFor="phone" className="liro-text-white">Phone number*</label>
                                            <input
                                                {...fieldProps('phone')}
                                                type="tel"
                                                autoComplete="tel"
                                                required
                                            />
                                            {errorText('phone')}
                                        </div>
                                    </div>

                                    <div className="col-lg-12">
                                        <div className="tp-contact-form-input mb-20">
                                            <label htmlFor="message" className="liro-text-white">How Can We Help You*</label>
                                            <textarea
                                                {...fieldProps('message')}
                                                required
                                            ></textarea>
                                            {errorText('message')}
                                        </div>

                                        <div className="tp-contact-form-btn">
                                            <button className="w-100" type="submit">
                                                <span>
                                                    <span className="text-1">Get in Touch</span>
                                                    <span className="text-2">Get in Touch</span>
                                                </span>
                                            </button>
                                            <a className="liro-whatsapp-alt" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                                                Prefer WhatsApp? Send this message on WhatsApp
                                            </a>
                                            <div className="ajax-response mt-5" aria-live="polite">
                                                {sent && (
                                                    <p className="liro-form-sent">
                                                        Thanks, {formData.name.trim().split(' ')[0]}! Your email app should now be open with your message ready to send.
                                                        If nothing opened, email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or use WhatsApp above.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ContactFormArea;

