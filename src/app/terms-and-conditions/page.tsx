import { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { ogImage, siteConfig } from "@/config/site";

const title = "Terms & Conditions - Liro Studios";
const description = "The terms that apply when you use the Liro Studios website and hire us for creative and digital marketing services.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms-and-conditions" },
  openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", title, description, url: "/terms-and-conditions" },
};

const mail = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: LegalSection[] = [
  {
    id: "using-the-site",
    title: "Using this website",
    body: (
      <ul>
        <li>You may browse this website for personal and business purposes.</li>
        <li>Please do not misuse it: no attempts to break, overload or gain unauthorised access to it, and no uploading of harmful, illegal or infringing content through our forms.</li>
        <li>Information on the website is general and may change without notice. It is not a binding offer.</li>
      </ul>
    ),
  },
  {
    id: "services",
    title: "Our services",
    body: (
      <p>
        The scope, deliverables, timelines and fees for any project are set out in the proposal, quotation or agreement we share with you. If that document says something different from these terms, the project document applies.
      </p>
    ),
  },
  {
    id: "quotes-payments",
    title: "Quotes and payments",
    body: (
      <ul>
        <li>Quotes are valid for 30 days unless stated otherwise.</li>
        <li>Most projects start after an advance payment. Remaining amounts are due as agreed in the proposal or invoice.</li>
        <li>Prices are in Indian Rupees and exclude applicable taxes such as GST unless stated.</li>
        <li>Third-party costs such as ad spend, stock media, domains, hosting, plugins and printing are billed separately or paid by you directly.</li>
      </ul>
    ),
  },
  {
    id: "revisions",
    title: "Feedback and revisions",
    body: (
      <p>
        Each project includes the number of revision rounds stated in the proposal. Extra rounds or changes to the agreed scope may be charged. Delays in feedback or materials from your side can move delivery dates.
      </p>
    ),
  },
  {
    id: "your-content",
    title: "Content you provide",
    body: (
      <p>
        You confirm that you own or have permission to use any logos, images, videos, text or other material you send us, including posts uploaded for a social media report, and that using them does not break anyone else&apos;s rights. You remain the owner of your material.
      </p>
    ),
  },
  {
    id: "ownership",
    title: "Ownership of the work",
    body: (
      <ul>
        <li>Once the project is paid in full, the final approved deliverables are yours to use for the agreed purpose.</li>
        <li>Drafts, unused concepts, working files and source files remain ours unless the proposal says they are included.</li>
        <li>We may show completed work in our portfolio and social media unless you ask us in writing not to.</li>
        <li>Fonts, stock assets and software used in the work stay subject to their own licences.</li>
      </ul>
    ),
  },
  {
    id: "results",
    title: "Marketing results",
    body: (
      <p>
        We work hard to grow your reach, leads and sales, but results on platforms like Google, Meta, Instagram and YouTube depend on many factors outside our control. We do not guarantee specific rankings, follower counts, engagement or revenue. Free social media reports are general recommendations, not guarantees.
      </p>
    ),
  },
  {
    id: "cancellation",
    title: "Cancellation",
    body: (
      <p>
        Either side may end a project with written notice. Work completed up to that point, and any costs already committed, will be charged. Advance payments are non-refundable once work has started, unless agreed otherwise in writing.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <p>
        To the extent the law allows, we are not liable for indirect or consequential losses such as lost profits or data, and our total liability for any project is limited to the fees you paid us for that project.
      </p>
    ),
  },
  {
    id: "links",
    title: "Links to other websites",
    body: <p>Our website links to third-party sites and social platforms. We are not responsible for their content, availability or privacy practices.</p>,
  },
  {
    id: "law",
    title: "Governing law",
    body: <p>These terms are governed by the laws of India. Any dispute will be handled by the courts of {siteConfig.locality}, {siteConfig.region}.</p>,
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these terms? Email {mail}, call <a href={`tel:${siteConfig.phoneE164}`}>{siteConfig.phone}</a> or visit our <Link href="/contact">contact page</Link>. See also our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    ),
  },
];

const TermsPage = () => (
  <LegalPage
    eyebrow="Legal"
    title="Terms & Conditions"
    updated="29 November 2026"
    intro={
      <p>
        These terms apply when you use the {siteConfig.name} website or hire us for branding, marketing, content, web and related services. By using the site or working with us, you agree to them.
      </p>
    }
    sections={sections}
  />
);

export default TermsPage;
