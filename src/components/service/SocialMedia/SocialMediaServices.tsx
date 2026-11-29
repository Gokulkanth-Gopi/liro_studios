/**
 * Social Media page: what we help with, as a simple card grid.
 */
import { CalendarDays, Megaphone, MessagesSquare, Sparkles, TrendingUp, Users } from "lucide-react";

const services = [
  { icon: CalendarDays, title: "Content Strategy", text: "Monthly content calendars, pillars and formats planned around your goals." },
  { icon: Megaphone, title: "Social Campaigns", text: "Launches, offers and seasonal campaigns built to be shared." },
  { icon: MessagesSquare, title: "Community Management", text: "Replies, DMs and comments handled daily in your brand voice." },
  { icon: Users, title: "Influencer Marketing", text: "Creators matched to your audience, briefed and tracked end to end." },
  { icon: Sparkles, title: "Reels & Creatives", text: "Scroll-stopping posts, carousels and short videos made in-house." },
  { icon: TrendingUp, title: "Reporting & Growth", text: "Monthly reports on reach, engagement and what to do next." },
];

const SocialMediaServices = () => (
  <section className="sd-page smm-services" aria-labelledby="smm-services-title">
    <div className="sd-container">
      <div className="smm-head">
        <span className="sd-eyebrow">What we do</span>
        <h2 className="sd-h2" id="smm-services-title">We can help you with</h2>
      </div>
      <div className="smm-services-grid">
        {services.map(({ icon: Icon, title, text }) => (
          <article key={title} className="smm-service-card">
            <span className="smm-service-icon" aria-hidden="true"><Icon size={20} /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default SocialMediaServices;
