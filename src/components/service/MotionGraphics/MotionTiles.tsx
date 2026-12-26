/** What we animate: every service shown as a small looping film of the Liro mark. */
import { ArrowRight, Check, Lightbulb, Rocket, Target } from 'lucide-react';
import type { ServicePageData } from '@/data/servicePagesData';
import LiroMark from './LiroMark';

const Explainer = () => (
    <div className="mt-explain"><i /><span><Lightbulb /></span><span><Target /></span><span><Rocket /></span><LiroMark /></div>
);
const Logo = () => <div className="mt-logo"><LiroMark /></div>;
const Social = () => (
    <div className="mt-social"><div><b>Grow</b><b>Digitally</b><b>Liro</b></div><LiroMark /></div>
);
const Product = () => (
    <div className="mt-product"><div>{['front', 'right', 'back', 'left', 'top'].map((f) => <span key={f} className={`is-${f}`}>{f !== 'top' && <LiroMark />}</span>)}</div></div>
);
const Ad = () => <div className="mt-ad"><div><LiroMark /><p>Grow digitally</p><span>Learn more</span></div></div>;
const Ui = () => (
    <div className="mt-ui"><div className="mt-ui-btn"><span>Send <ArrowRight /></span><i /><Check /></div><div className="mt-ui-switch"><i /></div><div className="mt-ui-load"><LiroMark /></div></div>
);

// Same order as the offerings in servicePagesData
const films = [Explainer, Logo, Social, Product, Ad, Ui];

const MotionTiles = ({ page }: { page: ServicePageData }) => (
    <ul className="mt-grid">
        {page.offerings.map((o, i) => {
            const Film = films[i];
            return (
                <li key={o.title}>
                    <div className="mt-film" aria-hidden="true">{Film && <Film />}</div>
                    <h3 className="sd-h3">{o.title}</h3>
                    <p className="sd-text">{o.text}</p>
                </li>
            );
        })}
    </ul>
);

export default MotionTiles;
