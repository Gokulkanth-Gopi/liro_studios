import { StaticImageData } from "next/image";

/* Liro client work used by the phone showcase (PhoneShowcase). */

import construction from "../../public/assets/img/project-img/554194483_17925538836135974_1392314382053237986_n..webp";
import luvPetz from "../../public/assets/img/project-img/project-13.webp";
import luvPetzUi from "../../public/assets/img/project-img/pro.webp";
import eventBillboard from "../../public/assets/img/project-img/565158960_17927490606135974_6826940222980642846_n..webp";
import eventCards from "../../public/assets/img/project-img/565416264_17927490594135974_735070345141775150_n..webp";
import nextGen from "../../public/assets/img/project-img/555162033_17925700464135974_5207640237035644391_n..webp";
import nextGenMockups from "../../public/assets/img/project-img/556724772_17925700617135974_1932408525454322182_n..webp";
import nextGenScreens from "../../public/assets/img/project-img/556049960_17925700605135974_3137724847948544726_n..webp";
import saleBillboard from "../../public/assets/img/project-img/554811231_17925445173135974_3927515930408068838_n..webp";
import yrp from "../../public/assets/img/project-img/page01.webp";
import shireen from "../../public/assets/img/project-img/588605887_17933294172135974_1866081618240896224_n..webp";
import shireenMockups from "../../public/assets/img/project-img/589205019_17933294214135974_697893561941630246_n..webp";
import hasthamLogo from "../../public/assets/img/project-img/554673526_17925445116135974_8111112567276349090_n..webp";
import hasthamPack from "../../public/assets/img/project-img/553655567_17925445164135974_1548929835760114199_n..webp";
import hasthamMockup from "../../public/assets/img/project-img/554174193_17925445155135974_7722113763933838037_n..webp";

export interface ShowcasePost {
    src: StaticImageData;
    alt: string;
    tags: string;
}

const p = (src: StaticImageData, alt: string, tags: string): ShowcasePost => ({ src, alt, tags });

/** Digital Marketing hero */
export const marketingWork: ShowcasePost[] = [
    p(construction, "Construction brand campaign creative", "#branding #campaign"),
    p(luvPetz, "Pet brand social post", "#petcare #socialmedia"),
    p(eventBillboard, "Event Stories billboard", "#weddings #outdoor"),
    p(nextGen, "NextGen Robotics Academy identity", "#edtech #launch"),
    p(saleBillboard, "Product sale billboard", "#sale #ads"),
    p(yrp, "Youth Republic Party campaign", "#campaign #reach"),
    p(shireen, "Shireen Glitz brand post", "#fashion #brand"),
    p(hasthamLogo, "Hastham Naturals logo post", "#organic #identity"),
    p(nextGenMockups, "NextGen mockups", "#mockups #digital"),
    p(hasthamPack, "Hastham packaging and billboard", "#packaging #ooh"),
];

/** Content Production section */
export const contentWork: ShowcasePost[] = [
    p(eventBillboard, "Event Stories billboard creative", "#ooh #creative"),
    p(nextGenMockups, "NextGen mockups", "#mockups #digital"),
    p(hasthamPack, "Hastham packaging shoot", "#packaging #product"),
    p(nextGenScreens, "NextGen screens and merchandise", "#mockups #merch"),
    p(shireenMockups, "Shireen Glitz brand applications", "#applications #print"),
    p(luvPetzUi, "Luv Petz UI design", "#uiux #app"),
    p(hasthamMockup, "Hastham product mockups", "#product #mockups"),
    p(saleBillboard, "Sale billboard creative", "#ads #ooh"),
    p(eventCards, "Event Stories print content", "#print #design"),
    p(construction, "Construction campaign visual", "#campaign #visual"),
];
