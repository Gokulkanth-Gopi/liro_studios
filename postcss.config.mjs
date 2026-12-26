/**
 * Production builds drop the template styles no page uses (about 9 in 10 rules).
 * Class names are read from the source below; names added by libraries at run
 * time are kept by the patterns in `safelist`. New dynamic class names that don't
 * start with one of those prefixes must be added there.
 */
const purge = [
    "@fullhuman/postcss-purgecss",
    {
        content: ["./src/**/*.{ts,tsx}"],
        defaultExtractor: (text) => text.match(/[\w-/:%.]*[\w-/:%]/g) ?? [],
        safelist: {
            standard: [/^html/, /^body/, /^collaps/, /^show$/, /^fade$/, /^active$/, /^is-/, /^liro-(dark|theme)/, /^pin-spacer/, /^no-js/],
            greedy: [
                /swiper/,
                /maplibregl/,
                // This site's own component styles. Some of these names are built in
                // code (`sd-layout-${name}`), so they can't be found by reading the source.
                /^(sd|mk|sm|is|wd|cp|ms|dm|mg|am|bb|has|gl|mp|gc|ai|lm|des|hero)-/,
                /^pt-[a-z]/,
                /^liro-(?!dark|theme)/,
            ],
        },
        // Unused @keyframes, @font-face and variables cost little and are easy to break
        keyframes: false,
        fontFace: false,
        variables: false,
    },
];

export default {
    plugins: process.env.NODE_ENV === "production" ? [purge] : [],
};
