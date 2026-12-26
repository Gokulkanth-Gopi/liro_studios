import * as THREE from "three";

/** Canvas painting shared by screens, labels and prints. */
export const drawing = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    paint(canvas.getContext("2d")!);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
};

export const fill = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number, r = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
};

const FONT = "Inter, system-ui, sans-serif";

/** Flat line of text, `height` world units tall. White by default so the material colour can tint it. */
export const label = (text: string, height: number, color = "#ffffff", weight = 600) => {
    const px = 64;
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.font = `${weight} ${px}px ${FONT}`;
    const w = Math.ceil(probe.measureText(text).width) + 8;
    const h = Math.round(px * 1.3);
    const map = drawing(w, h, (c) => {
        c.font = `${weight} ${px}px ${FONT}`;
        c.fillStyle = "#ffffff";
        c.textBaseline = "middle";
        c.fillText(text, 4, h / 2);
    });
    const material = new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false });
    return new THREE.Mesh(new THREE.PlaneGeometry((w / h) * height, height), material);
};

/** Text running round a circle, for engraved lens rings. Returns a square texture. */
export const ringText = (text: string, size: number, radius: number, px: number, color: string) =>
    drawing(size, size, (c) => {
        c.font = `600 ${px}px ${FONT}`;
        c.fillStyle = color;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.translate(size / 2, size / 2);
        for (const [i, ch] of [...text].entries()) {
            c.save();
            c.rotate((i / text.length) * Math.PI * 2);
            c.fillText(ch, 0, -radius);
            c.restore();
        }
    });
