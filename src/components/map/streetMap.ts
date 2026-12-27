import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { EARTH_TILES } from "./earth";
import { PIN_ROOM, pinOnMap, pinPicture } from "./pins";
import { HUB, PLACES, type Place } from "./places";

export type StreetMap = {
    /** Resolves once the first picture is drawn. Rejects when the map cannot load. */
    ready: Promise<void>;
    flyTo: (place: Place, ms: number) => void;
    /** Pull straight back up to where the globe takes over. */
    leave: (place: Place, zoom: number) => Promise<void>;
    setDark: (dark: boolean) => void;
    dispose: () => void;
};

const styleFor = (dark: boolean) => `https://tiles.openfreemap.org/styles/${dark ? "fiord" : "liberty"}`;
const GIVE_UP = 12000;

/** Get the style and tile list into the browser cache before the globe is tapped. */
export const warmUp = (dark: boolean) => {
    [styleFor(dark), "https://tiles.openfreemap.org/planet"].forEach((url) => void fetch(url).catch(() => {}));
    // the whole Earth in 20 small tiles, so long flights never cross an empty map
    [1, 2].forEach((z) => {
        for (let i = 0; i < 4 ** z; i++) {
            const url = EARTH_TILES.replace("{z}", `${z}`).replace("{y}", `${i >> z}`).replace("{x}", `${i % 2 ** z}`);
            void fetch(url).catch(() => {});
        }
    });
};

/** Street map (OpenStreetMap data) that starts exactly where the 3D globe's camera stops. */
export const createStreetMap = (
    container: HTMLElement,
    options: { place: Place; zoom: number; dark: boolean; reducedMotion: boolean; onPick: (place: Place) => void }
): StreetMap => {
    const { place, zoom, reducedMotion, onPick } = options;
    let dark = options.dark;
    const map = new maplibregl.Map({
        container,
        style: styleFor(dark),
        center: [place.lng, place.lat],
        zoom,
        attributionControl: { compact: true },
        // the page keeps scrolling over the map: zoom with ctrl/cmd + wheel or two fingers
        cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl(), "bottom-right");
    // a single missing tile is not worth an error: the coarser one below it stays
    map.on("error", (e) => console.warn("Street map:", e.error?.message));
    map.on("style.load", () => {
        // round world when far out, so trips between countries look like the globe
        map.setProjection({ type: "globe" });
        // from high up the map is the same real Earth as the globe; it clears to streets on the way down
        const firstLabel = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
        // a coarse Earth that is always there, and the sharp one over it
        [{ id: "earth-far", maxzoom: 2 }, { id: "earth", maxzoom: 8 }].forEach(({ id, maxzoom }) => {
            map.addSource(id, { type: "raster", tiles: [EARTH_TILES], tileSize: 256, maxzoom, attribution: "Earth: NASA" });
            map.addLayer({
                id,
                type: "raster",
                source: id,
                maxzoom: 10,
                paint: { "raster-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 9.5, 0], "raster-brightness-min": 0.06, "raster-saturation": 0.1 },
            }, firstLabel);
        });
        // streets and place names only: no shop and clinic icons
        map.getStyle().layers.forEach((l) => {
            if ("source-layer" in l && l["source-layer"] === "poi") map.setLayoutProperty(l.id, "visibility", "none");
            // the dark style's blue names are hard to read on the Earth picture
            else if (dark && l.type === "symbol") {
                map.setPaintProperty(l.id, "text-color", "#ffffff");
                map.setPaintProperty(l.id, "text-halo-color", "#1a2340");
            }
        });
    });

    [HUB, ...PLACES].forEach((p) => {
        const el = document.createElement("div");
        el.className = "liro-globe-spot";
        el.append(pinPicture());
        new maplibregl.Marker({ element: el, anchor: "bottom", opacityWhenCovered: "0" }).setLngLat([p.lng, p.lat]).addTo(map);
        el.style.cursor = "pointer";
        el.setAttribute("aria-label", p.name);
        el.addEventListener("click", (e) => {
            e.stopPropagation();
            onPick(p);
        });
    });

    const sizePins = () => container.style.setProperty("--pin", `${(pinOnMap(map.getZoom(), zoom) * PIN_ROOM).toFixed(1)}px`);
    map.on("zoom", sizePins);
    sizePins();

    let timer: ReturnType<typeof setTimeout>;
    const ready = new Promise<void>((resolve, reject) => {
        timer = setTimeout(() => reject(new Error("The street map took too long to load")), GIVE_UP);
        map.once("load", () => {
            clearTimeout(timer);
            resolve();
        });
    });

    return {
        ready,
        flyTo: (p, ms) => {
            const camera = { center: [p.lng, p.lat] as [number, number], zoom: p.zoom, pitch: p.zoom >= 13 ? 50 : 0, bearing: 0 };
            if (reducedMotion) map.jumpTo(camera);
            else map.flyTo({ ...camera, duration: ms, essential: true });
        },
        leave: (p, to) =>
            new Promise((resolve) => {
                const camera = { center: [p.lng, p.lat] as [number, number], zoom: to, pitch: 0, bearing: 0 };
                map.stop();
                if (reducedMotion) {
                    map.jumpTo(camera);
                    return resolve();
                }
                map.once("moveend", () => resolve());
                map.flyTo({ ...camera, duration: 1300, essential: true });
            }),
        setDark: (next) => {
            if (next === dark) return;
            dark = next;
            map.setStyle(styleFor(dark));
        },
        dispose: () => {
            clearTimeout(timer);
            map.remove();
        },
    };
};
