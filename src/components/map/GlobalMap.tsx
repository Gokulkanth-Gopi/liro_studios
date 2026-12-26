"use client";

import SceneCanvas from '@/components/shared/SceneCanvas/SceneCanvas';
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import type { GlobeScene } from "./globeScene";
import type { StreetMap } from "./streetMap";
import { HUB, PLACES, type Place } from "./places";
import "./global-map.scss";

/**
 * "Global Digital Network": a 3D desk globe with a route from Salem to every place.
 * Tapping it flies down into a street map of that place, and "Back to globe" flies out.
 * Three.js loads only when the section comes near, and drawing stops off screen.
 * The list of places works without the 3D and is the keyboard way to turn the globe.
 */
type Mode = "globe" | "diving" | "map" | "rising";
const FADE = 500;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const GlobalMap = () => {
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pinsRef = useRef<HTMLDivElement>(null);
    const hubRef = useRef<HTMLSpanElement>(null);
    const placeRef = useRef<HTMLSpanElement>(null);
    const sceneRef = useRef<GlobeScene | null>(null);
    const [chosen, setChosen] = useState<Place | null>(null);
    const [ready, setReady] = useState(false);
    const mapBoxRef = useRef<HTMLDivElement>(null);
    const backRef = useRef<HTMLButtonElement>(null);
    const openRef = useRef<HTMLButtonElement>(null);
    const mapRef = useRef<StreetMap | null>(null);
    const modeRef = useRef<Mode>("globe");
    const placeNow = useRef<Place>(HUB);
    const syncRef = useRef(() => {});
    const prepared = useRef(false);
    const returnFocus = useRef(false);
    /** Goes up with every flight, so a cancelled one can tell it is no longer wanted. */
    const flight = useRef(0);
    const [mode, setModeState] = useState<Mode>("globe");
    const [failed, setFailed] = useState(false);
    const setMode = (next: Mode) => {
        modeRef.current = next;
        setModeState(next);
    };
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        if (resolvedTheme) {
            sceneRef.current?.setDark(resolvedTheme === "dark");
            mapRef.current?.setDark(resolvedTheme === "dark");
        }
    }, [resolvedTheme, ready]);

    const dropMap = () => {
        mapRef.current?.dispose();
        mapRef.current = null;
    };

    const prepare = () => {
        if (prepared.current) return;
        prepared.current = true;
        import("./streetMap")
            .then(({ warmUp }) => warmUp(document.documentElement.classList.contains("liro-dark")))
            .catch(() => {
                prepared.current = false;
            });
    };

    const open = async (place: Place) => {
        const scene = sceneRef.current;
        const box = mapBoxRef.current;
        if (!scene || !box || modeRef.current !== "globe") return;
        const id = ++flight.current;
        const current = () => id === flight.current;
        placeNow.current = place;
        setChosen(place);
        setFailed(false);
        setMode("diving");
        // the map loads while the globe is still on its way down
        const loading = import("./streetMap").then(async ({ createStreetMap }) => {
            if (!current()) return;
            const map = createStreetMap(box, {
                place,
                zoom: scene.mapZoom(place),
                dark: document.documentElement.classList.contains("liro-dark"),
                reducedMotion: isReduced(),
                onPick: (p) => visit(p),
            });
            mapRef.current = map;
            await map.ready;
        });
        try {
            await Promise.all([loading, scene.dive(place)]);
            if (!current()) return;
            setMode("map");
            mapRef.current?.flyTo(placeNow.current, 3200);
            backRef.current?.focus({ preventScroll: true });
            await wait(FADE);
            // the globe is covered now, so it can rest
            if (current()) syncRef.current();
        } catch (err) {
            if (!current()) return;
            console.warn("Street map unavailable", err);
            setFailed(true);
            await close();
        }
    };

    const visit = (place: Place) => {
        placeNow.current = place;
        setChosen(place);
        mapRef.current?.flyTo(place, 3600);
    };

    const close = async () => {
        const scene = sceneRef.current;
        if (!scene || modeRef.current === "globe" || modeRef.current === "rising") return;
        const id = ++flight.current;
        const place = placeNow.current;
        const wasMap = modeRef.current === "map";
        returnFocus.current = !!(backRef.current?.contains(document.activeElement) || mapBoxRef.current?.contains(document.activeElement));
        if (wasMap) {
            await mapRef.current?.leave(place, scene.mapZoom(place));
            if (id !== flight.current) return;
            scene.dive(place, true);
        }
        setMode("rising");
        syncRef.current();
        if (wasMap) await wait(FADE);
        if (id !== flight.current) return;
        dropMap();
        await scene.rise();
        if (id !== flight.current) return;
        // another place may have been chosen on the way
        scene.focus(placeNow.current);
        setMode("globe");
    };

    const choose = (place: Place) => {
        if (modeRef.current === "map") return visit(place);
        if (modeRef.current !== "globe") {
            // mid-flight: the map goes on to this place once it is open
            placeNow.current = place;
            setChosen(place);
            return;
        }
        const next = chosen === place ? null : place;
        setChosen(next);
        sceneRef.current?.focus(next);
    };

    // back on the globe: keyboard users continue from the button that opens the map
    useEffect(() => {
        if (mode !== "globe" || !returnFocus.current) return;
        returnFocus.current = false;
        if (document.activeElement === document.body) openRef.current?.focus({ preventScroll: true });
    }, [mode]);

    // the scene and the listeners are made once, but must always call the latest version
    const openLatest = useRef(open);
    const closeLatest = useRef(close);
    const prepareLatest = useRef(prepare);
    useEffect(() => {
        openLatest.current = open;
        closeLatest.current = close;
        prepareLatest.current = prepare;
    });

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;
        // fetch the map code before the tap, so the dive does not wait for it
        const enter = () => prepareLatest.current();
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") void closeLatest.current();
        };
        stage.addEventListener("pointerenter", enter);
        stage.addEventListener("keydown", key);
        return () => {
            stage.removeEventListener("pointerenter", enter);
            stage.removeEventListener("keydown", key);
        };
    }, []);

    useEffect(() => {
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        const pinBox = pinsRef.current;
        const hubLabel = hubRef.current;
        const placeLabel = placeRef.current;
        if (!stage || !canvas || !pinBox || !hubLabel || !placeLabel) return;

        let scene: GlobeScene | null = null;
        let cancelled = false;
        let onScreen = false;
        const sync = () => scene?.setVisible(onScreen && !document.hidden && modeRef.current !== "map");
        syncRef.current = sync;
        const resizer = new ResizeObserver(() => scene?.resize());

        const load = () =>
            import("./globeScene")
                .then(({ createGlobeScene }) => {
                    if (cancelled) return;
                    scene = createGlobeScene(canvas, {
                        dark: document.documentElement.classList.contains("liro-dark"),
                        reducedMotion: isReduced(),
                        pinBox,
                        hubLabel,
                        placeLabel,
                        onTurn: () => setChosen(null),
                        onOpen: (place) => openLatest.current(place),
                    });
                    sceneRef.current = scene;
                    resizer.observe(canvas);
                    sync();
                    setReady(true);
                })
                .catch((err) => {
                    // No WebGL: the list of places still says it all
                    console.warn("3D globe unavailable", err);
                });

        const near = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            near.disconnect();
            void load();
        }, { rootMargin: "800px 0px" });
        const watcher = new IntersectionObserver(([entry]) => {
            onScreen = entry?.isIntersecting ?? false;
            sync();
        });
        near.observe(stage);
        watcher.observe(stage);
        document.addEventListener("visibilitychange", sync);

        return () => {
            cancelled = true;
            near.disconnect();
            watcher.disconnect();
            resizer.disconnect();
            document.removeEventListener("visibilitychange", sync);
            flight.current++;
            mapRef.current?.dispose();
            mapRef.current = null;
            scene?.dispose();
            sceneRef.current = null;
        };
    }, []);

    return (
        <section className="liro-globe">
            <div className="container liro-globe-inner">
                <div className="liro-globe-copy">
                    <h2 className="liro-globe-title">Global Digital Network</h2>
                    <p className="liro-globe-text">Delivering high-performance digital solutions worldwide</p>
                    <ul className="liro-globe-list">
                        {[HUB, ...PLACES].map((place) => (
                            <li key={place.name}>
                                <button
                                    type="button"
                                    className={place === HUB ? "is-hub" : undefined}
                                    aria-pressed={chosen === place}
                                    onClick={() => choose(place)}
                                >
                                    {place.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <button
                        ref={openRef}
                        type="button"
                        className="liro-globe-open"
                        disabled={!ready || mode !== "globe"}
                        onClick={() => open(chosen ?? HUB)}
                    >
                        Open street map
                    </button>
                    <p className="liro-globe-note" role="status">
                        {failed ? "The street map could not load. Check your connection and try again." : ""}
                    </p>
                </div>
                <div
                    ref={stageRef}
                    className={`liro-globe-stage is-${mode} ${ready ? "is-ready" : ""}`}
                >
                    <SceneCanvas ref={canvasRef} className="liro-globe-canvas" />
                    <div ref={pinsRef} className="liro-globe-pins" aria-hidden="true" />
                    <span ref={hubRef} className="liro-globe-label" aria-hidden="true">Salem</span>
                    <span ref={placeRef} className="liro-globe-label" aria-hidden="true">{chosen?.name}</span>
                    <div className="liro-globe-map" inert={mode !== "map"}>
                        <div ref={mapBoxRef} className="liro-globe-map-box" />
                    </div>
                    <div className="liro-globe-bar" inert={mode !== "map" && mode !== "diving"}>
                        <button ref={backRef} type="button" onClick={close}>Back to globe</button>
                        <span role="status">{mode === "diving" ? `Flying to ${chosen?.name}` : chosen?.name}</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default GlobalMap;
