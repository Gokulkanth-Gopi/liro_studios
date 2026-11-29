/**
 * Motion Graphics: each service gets a small looping "video" built in code
 * (CSS keyframes), so visitors see the motion instead of reading about it.
 */
import { Heart, Play } from "lucide-react";

const Explainer = () => (
  <div className="mg-demo mg-explainer" aria-hidden="true">
    <div className="mg-scenes">
      <div className="mg-scene"><span className="mg-q">?</span><i>The problem</i></div>
      <div className="mg-scene"><span className="mg-bulb" /><i>The idea</i></div>
      <div className="mg-scene"><span className="mg-check" /><i>The result</i></div>
    </div>
  </div>
);

const LogoReveal = () => (
  <div className="mg-demo mg-logo" aria-hidden="true">
    <span className="mg-shape mg-circle" />
    <span className="mg-shape mg-square" />
    <span className="mg-shape mg-tri" />
    <strong className="mg-word">liro</strong>
  </div>
);

const SocialPost = () => (
  <div className="mg-demo mg-social" aria-hidden="true">
    <div className="mg-post">
      <div className="mg-post-img"><span /><span /><span /></div>
      <div className="mg-post-bar">
        <Heart className="mg-heart" size={16} />
        <span className="mg-count"><b>1.2k</b><b>1.3k</b><b>1.4k</b></span>
      </div>
    </div>
    <Heart className="mg-pop" size={46} />
  </div>
);

const Product = () => (
  <div className="mg-demo mg-product" aria-hidden="true">
    <div className="mg-cube">
      <span className="f1" /><span className="f2" /><span className="f3" />
      <span className="f4" /><span className="f5" /><span className="f6" />
    </div>
    <span className="mg-floor" />
  </div>
);

const AdCreative = () => (
  <div className="mg-demo mg-ad" aria-hidden="true">
    <div className="mg-ad-words">
      <span>New drop</span>
      <span>50% off</span>
      <span>Shop now</span>
    </div>
    <span className="mg-ad-bar" />
  </div>
);

const UiMotion = () => (
  <div className="mg-demo mg-ui" aria-hidden="true">
    <span className="mg-toggle"><i /></span>
    <span className="mg-button">Add to cart</span>
    <span className="mg-loader"><i /><i /><i /></span>
  </div>
);

const demos = [Explainer, LogoReveal, SocialPost, Product, AdCreative, UiMotion];

const MotionDemos = ({ offerings }: { offerings: { title: string; text: string }[] }) => (
  <div className="mg-grid">
    {offerings.map((o, i) => {
      const Demo = demos[i % demos.length]!;
      return (
        <article key={o.title} className="mg-card">
          <div className="mg-screen">
            <Demo />
            <div className="mg-player" aria-hidden="true">
              <Play size={12} />
              <span className="mg-progress"><i /></span>
              <span className="mg-time">0:0{(i % 4) + 4}</span>
            </div>
          </div>
          <div className="mg-copy">
            <span className="sd-step-num">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="sd-h3">{o.title}</h3>
            <p className="sd-text">{o.text}</p>
          </div>
        </article>
      );
    })}
  </div>
);

export default MotionDemos;
