/** Location pins. The same emoji, at the same size, on the globe and on the street map. */
const PIN = "📍";
/** Size in pixels the emoji is drawn at: twice the largest pin, so it stays sharp on phones. */
const DRAWN = 112;
/** The picture has this much room around the emoji for its shadow. */
export const PIN_ROOM = 1.5;

const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

/** Height in pixels on the globe. `close`: 0 = whole globe, 1 = where the street map takes over. */
export const pinOnGlobe = (hub: boolean, close: number) => mix(hub ? 44 : 34, 30, close);

/** Height in pixels on the street map: the closer you zoom in, the smaller. `from` is the zoom of the take-over. */
export const pinOnMap = (zoom: number, from: number) => mix(30, 22, (zoom - from) / (15 - from));

/**
 * The emoji and its shadow as a picture, with the point of the pin in the middle of the bottom
 * edge. The globe draws it inside its 3D picture: as page elements over the canvas, moving
 * emoji were left behind or cut in half by Safari on iPhones.
 */
export const pinPicture = () => {
    const size = DRAWN * PIN_ROOM;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    if (!pen) return canvas;
    pen.font = `${DRAWN}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    // every system draws the emoji a little differently: look for the lowest painted row
    pen.fillText(PIN, size / 2, size / 2);
    const { data } = pen.getImageData(0, 0, size, size);
    let last = data.length - 1;
    while (last > 0 && data[last]! < 128) last -= 4;
    const point = last > 0 ? Math.floor(last / 4 / size) + 1 : size;
    pen.clearRect(0, 0, size, size);
    pen.shadowColor = "rgb(0 0 0 / 35%)";
    pen.shadowBlur = DRAWN * 0.08;
    pen.shadowOffsetY = DRAWN * 0.04;
    pen.fillText(PIN, size / 2, size / 2 + size - point);
    return canvas;
};
