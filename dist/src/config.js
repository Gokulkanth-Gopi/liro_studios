// Brand + story copy. Edit here to rebrand the whole experience.
export const BRAND = {
  name: 'LIRO',
  tagline: 'CREATIVE DIGITAL AGENCY · 360° MARKETING',
  ctaLabel: 'Get a Free Consultation',
  ctaHref: '/contact',
}

// Scroll length of the pinned story, in viewport heights.
export const STORY_LENGTH = 8

// p = overall scroll progress (0 → 1). `in` / `out` drive the text overlay.
export const CHAPTERS = [
  {
    index: '01',
    label: 'The Shoot Set',
    title: 'Every ambitious brand starts with a bold vision.',
    copy: 'Strategy, cinematography & craft — composed in a studio built for performance.',
    start: 0,
    end: 0.25,
    in: 0,
    out: 0.2,
  },
  {
    index: '02',
    label: 'Inside the Lens',
    title: 'Captured through creative precision.',
    copy: 'Every frame bends the light to define your unique brand identity.',
    start: 0.25,
    end: 0.5,
    in: 0.305,
    out: 0.455,
  },
  {
    index: '03',
    label: 'The Camera Screen',
    title: 'The authentic moment.',
    copy: 'High-definition digital production that tells your story with clarity.',
    start: 0.5,
    end: 0.75,
    in: 0.535,
    out: 0.715,
  },
  {
    index: '04',
    label: 'The Edit Lab',
    title: 'Refined to perfection.',
    copy: 'Motion graphics, sound design & grading — every detail elevated.',
    start: 0.75,
    end: 0.9,
    in: 0.79,
    out: 0.88,
  },
  {
    index: '05',
    label: 'The Logo Reveal',
    // No overlay copy: the logo itself is the finale, then docks into the navbar.
    hideText: true,
    title: '',
    copy: '',
    start: 0.88,
    end: 1,
    in: 0.91,
    out: 0.97,
  },
]
