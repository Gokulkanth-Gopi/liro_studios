import type { StaticImageData } from 'next/image';
import clay from '../../../../public/assets/img/photography/product.webp';
import weaver from '../../../../public/assets/img/photography/weaver.webp';
import flowers from '../../../../public/assets/img/photography/reel.webp';
import event from '../../../../public/assets/img/photography/event.webp';

export type Sample = {
    label: string;
    photo: StaticImageData;
    /** Part of the photo to keep in square, tall and wide shapes (object-position) */
    square: string;
    tall: string;
    wide: string;
    headline: string;
    text: string;
    search: string;
    button: string;
    /** Button and avatar colour; white text on it passes AA */
    colour: string;
};

/** The kinds of business a visitor can try in the ad maker. */
export const samples: Sample[] = [
    { label: 'Homeware', photo: clay, square: '62% 50%', tall: '73% 50%', wide: '50% 42%', headline: 'Made by hand, made to last', text: 'Clay cups and handloom towels for everyday use.', search: 'handmade clay cups', button: 'Shop now', colour: '#a34725' },
    { label: 'Sarees', photo: weaver, square: '62% 50%', tall: '62% 50%', wide: '50% 45%', headline: 'Sarees, straight from the loom', text: 'Woven to order by the people who know silk best.', search: 'handloom silk sarees', button: 'See the range', colour: '#8a2d4b' },
    { label: 'Flowers', photo: flowers, square: '92% 50%', tall: '92% 50%', wide: '50% 50%', headline: 'Fresh flowers, every morning', text: 'Garlands and loose flowers for home and temple.', search: 'fresh flowers near me', button: 'Order today', colour: '#2f6b3c' },
    { label: 'Events', photo: event, square: '55% 50%', tall: '66% 50%', wide: '50% 40%', headline: 'Weddings people talk about', text: 'Planning, food and decor, handled for you.', search: 'wedding planner in salem', button: 'Get a quote', colour: '#5b3b8c' },
];
