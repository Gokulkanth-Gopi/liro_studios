import { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { ogImage, siteConfig } from "@/config/site";

const title = "Privacy Policy - Liro Studios";
const description = "How Liro Studios collects, uses and protects the information you share through our website, forms and services.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy-policy" },
  openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", title, description, url: "/privacy-policy" },
};

const mail = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: LegalSection[] = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>We only collect information you choose to give us, or that is needed to run the website:</p>
        <ul>
          <li><strong>Contact details</strong> such as your name, email address and phone number when you send an enquiry, email us, call us or message us on WhatsApp.</li>
          <li><strong>Project details</strong> you share with us, such as your business, goals, budget and timelines.</li>
          <li><strong>Files you upload</strong> through the Free Social Media Report form, such as screenshots, images or short videos of your social media posts, together with your page or handle.</li>
          <li><strong>Basic technical data</strong> that web servers record automatically, such as IP address, browser type and the pages requested, used for security and to keep the site working.</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use your information",
    body: (
      <ul>
        <li>To reply to your enquiry and give you quotes, proposals and reports you ask for.</li>
        <li>To review the posts you upload and prepare your social media report.</li>
        <li>To deliver, manage and invoice the services you hire us for.</li>
        <li>To keep the website secure and fix problems.</li>
        <li>To send you occasional updates only if you have agreed to receive them. You can opt out at any time.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "How we share information",
    body: (
      <>
        <p>We do not sell or rent your personal information. We share it only with trusted providers who help us run our business, and only as much as they need:</p>
        <ul>
          <li><strong>Website hosting and forms</strong> (Netlify), which hosts this website and stores form submissions and uploaded files.</li>
          <li><strong>Email and messaging</strong> services we use to reply to you, such as email and WhatsApp.</li>
          <li><strong>Authorities</strong> where the law requires us to.</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        This website does not use advertising or tracking cookies. We store one small setting in your browser to remember whether you chose the light or dark theme. Third-party pages we link to (for example Instagram, LinkedIn, Facebook or WhatsApp) have their own cookie policies.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep enquiries and uploaded files only as long as needed to respond to you and deliver our work, and then for as long as required for accounting or legal reasons. Report uploads are normally deleted within 90 days unless you become a client. You can ask us to delete your information sooner.
      </p>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    body: (
      <p>
        The website is served over HTTPS and access to submissions is limited to our team. No method of sending or storing data online is completely secure, so please avoid uploading sensitive personal documents through our forms.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>
          You can ask to see, correct or delete the personal information we hold about you, or withdraw any consent you gave, in line with applicable law including India&apos;s Digital Personal Data Protection Act, 2023. Email {mail} and we will reply within a reasonable time.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>Our website and services are meant for businesses and adults. We do not knowingly collect information from children under 18.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>We may update this policy from time to time. The date at the top of this page shows when it last changed.</p>,
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about this policy? Email {mail}, call <a href={`tel:${siteConfig.phoneE164}`}>{siteConfig.phone}</a>, or write to {siteConfig.name}, {siteConfig.locality}, {siteConfig.region}, India. You can also use our <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
];

const PrivacyPolicyPage = () => (
  <LegalPage
    eyebrow="Legal"
    title="Privacy Policy"
    updated="29 November 2026"
    intro={
      <p>
        This policy explains what information {siteConfig.name} (&quot;we&quot;, &quot;us&quot;) collects when you visit lirostudios.com or work with us, how we use it, and the choices you have.
      </p>
    }
    sections={sections}
  />
);

export default PrivacyPolicyPage;
