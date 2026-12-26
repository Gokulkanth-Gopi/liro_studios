import * as THREE from "three";
import { getImageProps, type StaticImageData } from "next/image";
import branding from "../../../public/assets/img/client-projects/hastham-naturals.webp";
import web from "../../../public/assets/img/client-projects/pg-associates.webp";
import social from "../../../public/assets/img/client-projects/i-lov-petz.webp";
import front from "../../../public/assets/img/client-projects/nextgen-robotics.webp";
import { drawing, fill } from "../hero-banner/studio/draw";

/** Everything printed or shown on a screen in the process story. Sizes are in thousandths of a model unit. */
const SANS = "Inter, system-ui, sans-serif";
const MONO = "ui-monospace, Menlo, Consolas, monospace";
type C = CanvasRenderingContext2D;
export type Rect = [x: number, y: number, w: number, h: number];

const say = (c: C, text: string, x: number, y: number, px: number, color: string, weight = 500, font = SANS) => {
    c.font = `${weight} ${px}px ${font}`;
    c.fillStyle = color;
    c.fillText(text, x, y);
};
const seeded = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};
const print = (w: number, h: number, sharp: number, paint: (c: C) => void) =>
    drawing(Math.round(w * sharp), Math.round(h * sharp), (c) => {
        c.scale(sharp, sharp);
        c.textBaseline = "alphabetic";
        paint(c);
    });
const greek = (c: C, x: number, y: number, w: number, lines: number, step = 17, color = "#aab1bf") => {
    const next = seeded(Math.round(x * 7 + y * 13 + w) + 1);
    for (let i = 0; i < lines; i++) {
        let at = x;
        const end = x + w * (i === lines - 1 ? 0.6 : 0.94 + next() * 0.06);
        while (at < end) {
            const word = Math.min(end - at, 12 + next() * 34);
            fill(c, color, at, y + i * step, word, 5, 2);
            at += word + 6;
        }
    }
};

export const barReport = () =>
    print(920, 1000, 1.3, (c) => {
        fill(c, "#fbfaf7", 0, 0, 920, 1000);
        say(c, "Audience research", 62, 104, 50, "#1b2142", 700);
        say(c, "Monthly reach by channel, in thousands", 62, 146, 24, "#6d7485");
        for (let i = 0; i <= 6; i++) {
            const y = 850 - i * 105;
            fill(c, i ? "#e3e4e6" : "#7d8494", 100, y, 760, i ? 2 : 3);
            say(c, `${i * 20}`, 52, y + 8, 22, "#8a90a0");
        }
        ["Search", "Social", "Video", "Direct"].forEach((n, i) => say(c, n, 130 + i * 187, 896, 25, "#3b4257", 600));
        say(c, "Sample report", 62, 956, 19, "#9aa0ad");
    });

export const shareReport = () =>
    print(800, 1160, 1.2, (c) => {
        fill(c, "#fbfaf7", 0, 0, 800, 1160);
        say(c, "Market share", 60, 104, 48, "#1b2142", 700);
        [["#3a97dc", "Brand"], ["#74cde4", "Competitor A"], ["#58c83f", "New demand"]].forEach(([color, n], i) => {
            fill(c, color!, 60, 760 + i * 54, 24, 24, 4);
            say(c, n!, 100, 781 + i * 54, 27, "#3b4257", 600);
        });
        greek(c, 60, 950, 680, 6, 26);
    });

export const cityMap = () =>
    print(1600, 1080, 1.28, (c) => {
        const next = seeded(77);
        fill(c, "#f1eee6", 0, 0, 1600, 1080);
        const flow = (pts: number[]) => {
            c.beginPath();
            c.moveTo(pts[0]!, pts[1]!);
            c.bezierCurveTo(pts[2]!, pts[3]!, pts[4]!, pts[5]!, pts[6]!, pts[7]!);
        };
        const river = [-40, 860, 460, 560, 820, 1160, 1660, 470];
        // city blocks with their buildings, on a grid turned a little
        c.save();
        c.translate(800, 540);
        c.rotate(-0.16);
        for (let gx = -11; gx < 11; gx++)
            for (let gy = -8; gy < 8; gy++) {
                const [x, y, w, h] = [gx * 96 + 9, gy * 82 + 9, 80, 66];
                fill(c, next() < 0.09 ? "#cfe6bd" : "#e7e2d6", x, y, w, h, 4);
                if (next() < 0.12) continue;
                for (let b = 0; b < 4; b++) fill(c, ["#d5cebe", "#dbd5c7", "#cdc6b6"][Math.floor(next() * 3)]!, x + 6 + (b % 2) * 36, y + 6 + Math.floor(b / 2) * 29, 18 + next() * 14, 12 + next() * 13, 1);
            }
        c.restore();
        const park = (x: number, y: number, rx: number, ry: number) => {
            c.fillStyle = "#bfdda6";
            c.beginPath();
            c.ellipse(x, y, rx, ry, 0.3, 0, 7);
            c.fill();
            for (let i = 0; i < 46; i++) {
                const a = next() * 6.28;
                const r = Math.sqrt(next()) * 0.88;
                c.fillStyle = ["#8fbf74", "#9dca82", "#82b368"][i % 3]!;
                c.beginPath();
                c.arc(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 6 + next() * 6, 0, 7);
                c.fill();
            }
        };
        park(250, 210, 170, 120);
        park(1330, 860, 190, 120);
        c.lineCap = "round";
        const stroke = (pts: number[], color: string, width: number) => {
            flow(pts);
            c.strokeStyle = color;
            c.lineWidth = width;
            c.stroke();
        };
        stroke(river, "#8dbfd6", 92);
        stroke(river, "#a9d3e4", 80);
        [[300, -20, 380, 400, 240, 700, 420, 1110], [-20, 420, 500, 380, 1000, 470, 1640, 180], [820, -20, 700, 330, 960, 660, 860, 1110], [1290, -20, 1180, 420, 1420, 640, 1340, 1110]].forEach((r) => {
            stroke(r, "#cf9d56", 24);
            stroke(r, "#fbd98d", 18);
        });
        say(c, "LAKE ROAD", 540, 392, 22, "#7b6a45", 600);
        say(c, "Old Town", 560, 250, 34, "#5c5a55", 700);
        say(c, "River Park", 170, 220, 26, "#48703a", 700);
        say(c, "Market", 1040, 610, 30, "#5c5a55", 700);
        say(c, "Launch Bay", 1250, 160, 32, "#5c5a55", 700);
        c.strokeStyle = "#8c8576";
        c.lineWidth = 3;
        c.strokeRect(22, 22, 1556, 1036);
        // worn where it folds
        for (let i = 1; i < 4; i++) {
            const g = c.createLinearGradient(i * 400 - 26, 0, i * 400 + 26, 0);
            g.addColorStop(0, "rgba(90,80,60,0)");
            g.addColorStop(0.48, "rgba(90,80,60,0.16)");
            g.addColorStop(0.5, "rgba(255,255,255,0.7)");
            g.addColorStop(0.52, "rgba(90,80,60,0.16)");
            g.addColorStop(1, "rgba(90,80,60,0)");
            c.fillStyle = g;
            c.fillRect(i * 400 - 26, 0, 52, 1080);
        }
    });

export const compassFace = () =>
    print(280, 280, 1, (c) => {
        fill(c, "#f7f3e8", 0, 0, 280, 280);
        c.translate(140, 140);
        for (let i = 0; i < 72; i++) {
            c.save();
            c.rotate((i / 72) * Math.PI * 2);
            fill(c, "#3a3426", -1, -128, 2, i % 6 ? 9 : 20);
            c.restore();
        }
        c.textAlign = "center";
        [["N", 0, -78], ["S", 0, 100], ["E", 88, 12], ["W", -88, 12]].forEach(([n, x, y]) => say(c, n as string, x as number, y as number, 32, n === "N" ? "#b3261e" : "#3a3426", 700));
    });

export const PAGE = { w: 1300, h: 940 };
/** The parts of the page, in the order they are designed. */
export const PAGE_PARTS: Rect[] = [[0, 0, 1300, 92], [56, 150, 590, 176], [690, 128, 554, 384], [56, 336, 560, 78], [56, 430, 270, 84], [56, 566, 372, 326], [464, 566, 372, 326], [872, 566, 372, 326]];

export const wireframe = () =>
    print(PAGE.w, PAGE.h, 1, (c) => {
        fill(c, "#ffffff", 0, 0, PAGE.w, PAGE.h);
        c.strokeStyle = "#b4bac7";
        c.lineWidth = 3;
        PAGE_PARTS.forEach(([x, y, w, h], i) => {
            fill(c, "#e6e9ef", x + 3, y + 3, w - 6, h - 6, 6);
            c.strokeRect(x + 3, y + 3, w - 6, h - 6);
            if (i !== 2 && i < 5) return;
            c.beginPath();
            c.moveTo(x + 3, y + 3);
            c.lineTo(x + w - 3, y + h - 3);
            c.moveTo(x + w - 3, y + 3);
            c.lineTo(x + 3, y + h - 3);
            c.stroke();
        });
    });

/** The finished page. Its photos are real client projects, painted in when they arrive. */
export const webPage = () => {
    const cover = (c: C, img: HTMLImageElement, [x, y, w, h]: Rect) => {
        const s = Math.min(img.naturalWidth / w, img.naturalHeight / h);
        c.save();
        c.beginPath();
        c.roundRect(x, y, w, h, 14);
        c.clip();
        c.drawImage(img, (img.naturalWidth - w * s) / 2, (img.naturalHeight - h * s) / 2, w * s, h * s, x, y, w, h);
        c.restore();
    };
    const photo = (c: C, [x, y, w, h]: Rect, a: string, b: string) => {
        const g = c.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, a);
        g.addColorStop(1, b);
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x, y, w, h, 14);
        c.fill();
    };
    const hero = PAGE_PARTS[2]!;
    const map = print(PAGE.w, PAGE.h, 1.2, (c) => {
        fill(c, "#ffffff", 0, 0, PAGE.w, PAGE.h);
        fill(c, "#101632", 0, 0, PAGE.w, 92);
        say(c, "liro", 56, 60, 42, "#ffffff", 700);
        ["Work", "Services", "Studio", "Contact"].forEach((n, i) => say(c, n, 660 + i * 150, 57, 25, "#d4daf0"));
        say(c, "Brands that grow", 56, 216, 66, "#101632", 700);
        say(c, "digitally.", 56, 294, 66, "#3f5493", 700);
        say(c, "Strategy, design and development from one", 56, 368, 25, "#5d6579");
        say(c, "studio, made for the people you want to reach.", 56, 402, 25, "#5d6579");
        fill(c, "#4fb337", 56, 434, 250, 74, 37);
        say(c, "Start a project", 94, 480, 25, "#ffffff", 600);
        photo(c, hero, "#24408e", "#7cd0e6");
        [["Branding", "#f0b35e", "#d5573b"], ["Web design", "#3a97dc", "#1b2f7a"], ["Social media", "#8adb6c", "#1f7f67"]].forEach(([n, a, b], i) => {
            const x = 56 + i * 408;
            photo(c, [x, 566, 372, 220], a!, b!);
            say(c, n!, x, 832, 30, "#101632", 700);
            greek(c, x, 852, 340, 2, 18, "#a5acbb");
        });
    });
    const shots: [StaticImageData, Rect][] = [[front, hero], ...[branding, web, social].map((src, i): [StaticImageData, Rect] => [src, [56 + i * 408, 566, 372, 220]])];
    shots.forEach(([src, place]) => {
        const img = new Image();
        img.onload = () => {
            cover((map.image as HTMLCanvasElement).getContext("2d")!, img, place);
            map.needsUpdate = true;
        };
        img.src = getImageProps({ src, alt: "", width: 640 }).props.src;
    });
    return map;
};

export const swatch = (color: string, name: string, code: string) =>
    print(300, 520, 0.8, (c) => {
        fill(c, "#fdfdfb", 0, 0, 300, 520);
        fill(c, color, 0, 0, 300, 372);
        say(c, "LIRO", 24, 420, 32, "#15181f", 700);
        say(c, name, 24, 456, 26, "#15181f");
        say(c, code, 24, 490, 23, "#6b7180");
    });

export const EDITOR = { w: 1160, h: 730 };
const CODE: [number, [string, string][]][] = [
    [0, [["import", "#c792ea"], [" { launch } ", "#d6deeb"], ["from", "#c792ea"], [' "@liro/studio"', "#a5d984"]]],
    [0, [["const", "#c792ea"], [" site ", "#82aaff"], ["= await ", "#89ddff"], ["build", "#ffcb6b"], ["({", "#d6deeb"]]],
    [1, [["design", "#f78c6c"], [": approved,", "#d6deeb"]]],
    [1, [["pages", "#f78c6c"], [": [", "#d6deeb"], ['"home"', "#a5d984"], [", ", "#d6deeb"], ['"work"', "#a5d984"], ["],", "#d6deeb"]]],
    [1, [["speed", "#f78c6c"], [": ", "#d6deeb"], ["100", "#ff9cac"], [",", "#d6deeb"]]],
    [0, [["});", "#d6deeb"]]],
    [0, [["await", "#c792ea"], [" launch", "#ffcb6b"], ["(site);", "#d6deeb"], ["  // ready", "#637777"]]],
];
export const CODE_LINES: Rect[] = CODE.map((_, i) => [232, 92 + i * 54, 900, 50]);
export const BUILD_BAR: Rect = [232, 590, 640, 20];
export const BUILD_DONE: Rect = [232, 628, 640, 56];

/** Code editor. Without `full` only its frame: the lines are laid over it as they are typed. */
export const editor = (full: boolean) =>
    print(EDITOR.w, EDITOR.h, 1.3, (c) => {
        fill(c, "#0f1524", 0, 0, EDITOR.w, EDITOR.h);
        fill(c, "#0a0f1b", 0, 0, 158, EDITOR.h);
        fill(c, "#171f33", 0, 0, EDITOR.w, 56);
        ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => fill(c, color, 22 + i * 28, 20, 16, 16, 8));
        fill(c, "#0f1524", 176, 12, 190, 44, 6);
        say(c, "launch.ts", 204, 42, 22, "#d6deeb", 500, MONO);
        ["src", " pages", " styles", " launch.ts", "public", "package"].forEach((n, i) => say(c, n, 18, 108 + i * 38, 19, i === 3 ? "#ffffff" : "#74809c", 500, MONO));
        CODE.forEach((_, i) => say(c, `${i + 1}`, 186, 126 + i * 54, 24, "#46506a", 500, MONO));
        fill(c, "#0a0f1b", 158, 506, EDITOR.w, 224);
        say(c, "TERMINAL", 190, 548, 19, "#74809c", 600);
        fill(c, "#232d47", 232, 590, 640, 20, 10);
        if (!full) return;
        CODE.forEach(([indent, parts], i) => {
            let x = 236 + indent * 44;
            parts.forEach(([text, color]) => {
                say(c, text, x, 126 + i * 54, 29, color, 500, MONO);
                x += c.measureText(text).width;
            });
        });
        fill(c, "#4fc935", 232, 590, 640, 20, 10);
        say(c, "✓ Build passed. Site is live.", 236, 666, 29, "#7be05f", 600, MONO);
    });

/** Paint, panel seams and rivets of the rocket. Left to right is once round, bottom to top is its height. */
export const rocketSkin = () =>
    print(1024, 1024, 1, (c) => {
        fill(c, "#f3f2ee", 0, 0, 1024, 1024);
        const next = seeded(5);
        for (let i = 0; i < 130; i++) {
            c.fillStyle = `rgba(70,74,88,${0.015 + next() * 0.035})`;
            c.fillRect(next() * 1024, next() * 1024, 4 + next() * 12, 60 + next() * 240);
        }
        fill(c, "#2f6fb8", 0, 0, 1024, 268);
        fill(c, "#23262e", 0, 940, 1024, 84);
        for (let i = 0; i < 8; i += 2) fill(c, "#23262e", i * 128, 800, 128, 34);
        fill(c, "#4fae38", 0, 292, 1024, 14);
        [268, 420, 640, 780, 940].forEach((y) => {
            fill(c, "rgba(40,44,58,0.55)", 0, y, 1024, 3);
            for (let x = 6; x < 1024; x += 26) fill(c, "rgba(60,64,78,0.5)", x, y + 10, 5, 5, 3);
        });
        for (let i = 0; i < 8; i++) fill(c, "rgba(40,44,58,0.35)", i * 128 + 40, 268, 2, 680);
        c.textAlign = "center";
        [256, 768].forEach((x) => {
            c.save();
            c.translate(x + 18, 700);
            c.rotate(-Math.PI / 2);
            say(c, "LIRO", 40, 0, 74, "#24408e", 800);
            c.restore();
        });
    });

/** A billow of smoke, lit from above. */
export const smokePuff = (seed: number) =>
    print(256, 256, 1, (c) => {
        const next = seeded(seed * 991 + 3);
        for (let i = 0; i < 90; i++) {
            const a = next() * 6.283;
            const far = Math.sqrt(next()) * 66;
            const [x, y, r] = [128 + Math.cos(a) * far, 128 + Math.sin(a) * far, 20 + next() * 34];
            const tone = Math.round(196 + 59 * THREE.MathUtils.clamp(0.72 - (y - 128) / 150 + (next() - 0.5) * 0.5, 0, 1));
            const g = c.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, `rgba(${tone},${tone},${tone},0.24)`);
            g.addColorStop(1, `rgba(${tone},${tone},${tone},0)`);
            c.fillStyle = g;
            c.fillRect(0, 0, 256, 256);
        }
    });
