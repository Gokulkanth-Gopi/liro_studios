/** Location pins. The same emoji, at the same size, on the globe and on the street map. */
export const PIN = "📍";
/** Size the emoji is drawn at. It is only ever scaled down from here, so it stays sharp. */
const DRAWN = 56;

const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

/** Height in pixels on the globe. `close`: 0 = whole globe, 1 = where the street map takes over. */
export const pinOnGlobe = (hub: boolean, close: number) => mix(hub ? 44 : 34, 30, close);

/** Height in pixels on the street map: the closer you zoom in, the smaller. `from` is the zoom of the take-over. */
export const pinOnMap = (zoom: number, from: number) => mix(30, 22, (zoom - from) / (15 - from));

export const pinScale = (height: number) => (height / DRAWN).toFixed(4);

/** The emoji stands on its point, so growing and shrinking never moves it off the place. */
export const createPin = () => {
    const el = document.createElement("span");
    el.className = "liro-globe-pin";
    el.setAttribute("aria-hidden", "true");
    const emoji = document.createElement("span");
    emoji.textContent = PIN;
    el.append(emoji);
    return el;
};
