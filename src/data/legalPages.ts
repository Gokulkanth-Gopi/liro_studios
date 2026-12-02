import { siteConfig } from "@/config/site";

/**
 * Privacy Policy and Terms & Conditions copy.
 * Written to match how the site actually works (no accounts, no analytics,
 * the contact form opens the visitor's own email app or WhatsApp).
 * Have it reviewed by your legal advisor before launch, and update
 * `updated` whenever the text changes.
 */

export type LegalBlock = string | { list: string[] };

export interface LegalSection {
    id: string;
    heading: string;
    blocks: LegalBlock[];
}

export interface LegalPageData {
    slug: "privacy-policy" | "terms-and-conditions";
    eyebrow: string;
    title: string;
    description: string;
    updated: string;
    intro: string;
    sections: LegalSection[];
}

const contactBlock = `Email ${siteConfig.email} or call ${siteConfig.phone}. Liro Studios, ${siteConfig.locality}, ${siteConfig.region}, India.`;

export const privacyPolicy: LegalPageData = {
    slug: "privacy-policy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    description:
        "How Liro Studios collects, uses and protects personal information when you visit lirostudios.com or contact us about a project.",
    updated: "2 December 2026",
    intro:
        "Liro Studios (“we”, “us”) respects your privacy. This policy explains what information we collect when you use this website or get in touch with us, why we collect it, and the choices you have.",
    sections: [
        {
            id: "what-we-collect",
            heading: "Information we collect",
            blocks: [
                "We only collect information you choose to give us, and a small amount of technical data needed to show the site.",
                {
                    list: [
                        "Contact details you send us: your name, email address, phone number, company and the message you write. Our contact form does not store this on our website; it opens your own email app or WhatsApp with the message ready, and you decide whether to send it.",
                        "Project information you share with us by email, WhatsApp, phone or in meetings, such as briefs, brand assets and feedback.",
                        "Basic technical data that any web server receives, such as your IP address, browser type and the pages requested. Our hosting provider may keep this in short-term server logs for security and reliability.",
                    ],
                },
            ],
        },
        {
            id: "how-we-use",
            heading: "How we use your information",
            blocks: [
                {
                    list: [
                        "To reply to your enquiry and prepare proposals or quotes.",
                        "To deliver, manage and invoice the services you engage us for.",
                        "To keep the website secure and working properly.",
                        "To meet our legal, tax and accounting obligations.",
                    ],
                },
                "We do not sell your personal information, and we do not use it for advertising profiles.",
            ],
        },
        {
            id: "cookies",
            heading: "Cookies and local storage",
            blocks: [
                "This website does not use advertising or analytics cookies. If you switch between the light and dark theme, your choice is saved in your browser’s local storage so the site remembers it. You can clear it at any time from your browser settings.",
            ],
        },
        {
            id: "third-parties",
            heading: "Third-party services",
            blocks: [
                "Some parts of the site load content from other providers, who receive your IP address when your browser requests it:",
                {
                    list: [
                        "Google Fonts, for typefaces used in the homepage animation.",
                        "OpenFreeMap, for the map tiles on our locations map.",
                        "WhatsApp (Meta) and your email provider, if you choose to contact us through them. Their own privacy policies apply to those messages.",
                    ],
                },
                "Links to our social media profiles take you to those platforms, which have their own privacy policies.",
            ],
        },
        {
            id: "sharing",
            heading: "When we share information",
            blocks: [
                "We share personal information only when it is needed: with trusted service providers who help us run our business (for example email, hosting and accounting) under confidentiality obligations, with your consent, or when required by law.",
            ],
        },
        {
            id: "retention",
            heading: "How long we keep it",
            blocks: [
                "We keep enquiry emails and messages for as long as needed to respond and to follow up on a potential project. Client project records are kept for the duration of our engagement and afterwards for the period required by Indian tax and accounting law.",
            ],
        },
        {
            id: "security",
            heading: "Security",
            blocks: [
                "We take reasonable technical and organisational measures to protect your information. No method of transmission over the internet is completely secure, so we cannot guarantee absolute security.",
            ],
        },
        {
            id: "your-rights",
            heading: "Your rights",
            blocks: [
                "Under India’s Digital Personal Data Protection Act, 2023 and other applicable laws, you can ask us to access, correct or delete the personal information we hold about you, or withdraw consent you have given. Contact us using the details below and we will respond within a reasonable time.",
            ],
        },
        {
            id: "children",
            heading: "Children",
            blocks: ["Our services are intended for businesses. We do not knowingly collect personal information from children under 18."],
        },
        {
            id: "changes",
            heading: "Changes to this policy",
            blocks: ["We may update this policy from time to time. The date at the top of this page shows when it was last changed."],
        },
        {
            id: "contact",
            heading: "Contact us",
            blocks: [`Questions about this policy or your information? ${contactBlock}`],
        },
    ],
};

export const termsAndConditions: LegalPageData = {
    slug: "terms-and-conditions",
    eyebrow: "Legal",
    title: "Terms & Conditions",
    description: "The terms that apply when you use the Liro Studios website and engage us for creative and digital marketing services.",
    updated: "2 December 2026",
    intro:
        "These terms apply to your use of lirostudios.com and to the services Liro Studios provides. By using this website or engaging our services, you agree to them. A signed proposal or agreement for a specific project takes priority over these terms where the two differ.",
    sections: [
        {
            id: "website-use",
            heading: "Using this website",
            blocks: [
                "You may browse this website for your own information. Please do not misuse it, for example by attempting to disrupt it, gain unauthorised access, or copy its content for commercial use without our permission.",
                "Content on the website is for general information and may change without notice. Prices, timelines and results described on the site are indicative and are confirmed only in a written proposal.",
            ],
        },
        {
            id: "services",
            heading: "Our services",
            blocks: [
                "We provide branding, digital marketing, social media, content production, photography and videography, motion graphics, web design, advertising and analytics services. The scope, deliverables, timeline and fees for each project are set out in a proposal or quotation that you accept in writing.",
            ],
        },
        {
            id: "client-responsibilities",
            heading: "Your responsibilities",
            blocks: [
                {
                    list: [
                        "Provide accurate information, timely feedback and approvals.",
                        "Supply logos, images, copy and other materials you have the right to use, and let us know of any restrictions.",
                        "Review and approve work before it is published. Once you approve it, you are responsible for its final use.",
                    ],
                },
                "Delays in feedback or materials may move agreed timelines.",
            ],
        },
        {
            id: "payments",
            heading: "Fees and payment",
            blocks: [
                "Fees, advance payments and payment milestones are stated in your proposal. Unless agreed otherwise, invoices are payable within the period shown on the invoice. Advertising spend on platforms such as Meta or Google is billed separately and is not part of our fees. Applicable taxes, including GST, are added to the fees.",
                "We may pause work on a project while payments are overdue.",
            ],
        },
        {
            id: "revisions",
            heading: "Revisions and changes",
            blocks: [
                "Each proposal includes a set number of revision rounds. Additional revisions, or changes to the agreed scope, may be charged separately after we confirm the cost with you.",
            ],
        },
        {
            id: "ip",
            heading: "Ownership of work",
            blocks: [
                "Once the project is paid for in full, you own the final approved deliverables made specifically for you. We keep ownership of our working files, tools, templates and know-how, unless the proposal says otherwise.",
                "Third-party assets such as stock images, fonts, music or plugins remain subject to their own licences.",
                "Unless you ask us not to, we may show the finished work in our portfolio and on our social media.",
            ],
        },
        {
            id: "results",
            heading: "Results",
            blocks: [
                "Marketing results depend on many factors outside our control, including platform algorithms, competition and market conditions. We work to agreed goals and report honestly on progress, but we do not guarantee specific rankings, reach, leads or sales.",
            ],
        },
        {
            id: "liability",
            heading: "Limitation of liability",
            blocks: [
                "To the extent permitted by law, we are not liable for indirect or consequential losses, such as lost profits or data. Our total liability for any project is limited to the fees you paid us for that project.",
            ],
        },
        {
            id: "cancellation",
            heading: "Cancellation",
            blocks: [
                "Either party may end a project by written notice. You will pay for work completed up to that date, and any advance paid for work already done is non-refundable unless the proposal says otherwise.",
            ],
        },
        {
            id: "law",
            heading: "Governing law",
            blocks: [
                `These terms are governed by the laws of India. Any dispute will be subject to the courts of ${siteConfig.locality}, ${siteConfig.region}.`,
            ],
        },
        {
            id: "changes",
            heading: "Changes to these terms",
            blocks: ["We may update these terms from time to time. The date at the top of this page shows when they were last changed."],
        },
        {
            id: "contact",
            heading: "Contact us",
            blocks: [`Questions about these terms? ${contactBlock}`],
        },
    ],
};
