import * as THREE from "three";
import { buildProCamera } from "./camera";
import { drawing, fill, label } from "./draw";
import {
    buildBackdrop, buildBook, buildCarpet, buildChair, buildCrate, buildDesk, buildFloorLamp, buildLaptop, buildMug, buildPlant, buildSlate, buildSofa,
    buildSoftbox, buildTable, buildTripod, cloth, leafMaterial, matte, turned,
} from "./furniture";
import { BRAND, box, buildModel, mesh, plastic, puck } from "./models";
import { createPace } from "./pace";
import { pack } from "./pack";
import { type Kit, buildBin, buildClock, buildColourCard, buildDeskThings, buildDirectorChair, buildGearCase, buildMoodboard, buildPouf, buildReflector, buildSideboard, buildTape, cord } from "./props";
import type { MirrorUniforms } from "./mirror";
import type { Beam } from "./post";
import { finish } from "./surface";

/** Room size: the floor is centred on the origin, back walls at -x and -z. */
export const ROOM = { w: 9.6, d: 8.4, h: 3.1 };

export type Room = {
    /** Pieces in the order they should appear. */
    pieces: THREE.Object3D[];
    root: THREE.Group;
    /** 0 = daylight, 1 = night. */
    setNight: (n: number) => void;
    /** Lamps, kept outside `root` so hiding the room does not change the light count. */
    lamps: THREE.Group;
    /** Two lamps without shadows, free to be used as coloured rim lights outside the room. */
    rims: [THREE.PointLight, THREE.PointLight];
    /** Lamps that cast shadows at night. */
    casters: THREE.PointLight[];
    /** Front glass of the studio camera. */
    lens: THREE.Object3D;
    /** The camera and its tripod, left out of the photo it takes. */
    shoot: THREE.Object3D;
    /** What the photo shows: walls, backdrop and products. */
    subject: THREE.Group[];
    /** The floor and what lies under it. */
    below: THREE.Object3D[];
    /** Light seen in the air at night. */
    beams: Beam[];
};

const landscape = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    fill(c, "#8fdcf0", x, y, w, h);
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(x + w * 0.74, y + h * 0.28, h * 0.12, 0, 7);
    c.fill();
    c.fillStyle = "#3a97dc";
    c.beginPath();
    c.ellipse(x + w * 0.25, y + h, w * 0.4, h * 0.5, 0, 0, 7);
    c.fill();
    c.fillStyle = "#58c83f";
    c.beginPath();
    c.ellipse(x + w * 0.78, y + h, w * 0.45, h * 0.34, 0, 0, 7);
    c.fill();
    c.restore();
};

const editorScreen = () =>
    drawing(512, 288, (c) => {
        fill(c, "#1a2050", 0, 0, 512, 288);
        landscape(c, 120, 18, 272, 150);
        fill(c, "#2b3478", 14, 18, 92, 150, 6);
        fill(c, "#2b3478", 406, 18, 92, 150, 6);
        ([["#58c83f", 20, 130], ["#74cde4", 160, 210], ["#6f80e8", 380, 110]] as [string, number, number][]).forEach(([k, x, w]) => fill(c, k, x, 192, w, 22, 5));
        ([["#6f80e8", 20, 230], ["#58c83f", 262, 160]] as [string, number, number][]).forEach(([k, x, w]) => fill(c, k, x, 222, w, 22, 5));
        fill(c, "#74cde4", 60, 252, 380, 18, 5);
        fill(c, "#ffffff", 236, 182, 3, 96);
    });

const siteScreen = () =>
    drawing(512, 288, (c) => {
        fill(c, "#eef4ff", 0, 0, 512, 288);
        fill(c, "#3f4fae", 0, 0, 512, 30);
        fill(c, "#1b2142", 30, 70, 190, 24, 5);
        fill(c, "#1b2142", 30, 104, 140, 24, 5);
        fill(c, "#aab7e4", 30, 146, 180, 10, 4);
        fill(c, "#aab7e4", 30, 164, 150, 10, 4);
        fill(c, "#58c83f", 30, 196, 104, 34, 17);
        landscape(c, 262, 60, 220, 180);
    });

const buildShell = (mirror: MirrorUniforms) => {
    const g = new THREE.Group();
    const { w, d, h } = ROOM;
    const t = 0.18;
    const floorMat = finish(new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.46, clearcoat: 0.22, clearcoatRoughness: 0.35 }), "planks");
    floorMat.userData.mirror = mirror;
    const sideMat = finish(matte("#ffffff", 0.88), "plaster");
    const backMat = finish(matte("#ffffff", 0.88), "plaster");
    const trim = matte("#ffffff", 0.5);
    const slab = matte("#ffffff", 0.9);
    // fine grids: the baked light is stored per vertex
    const below = [
        mesh(new THREE.PlaneGeometry(w, d, 150, 132).rotateX(-Math.PI / 2), floorMat),
        mesh(new THREE.BoxGeometry(w + t, 0.24, d + t, 40, 1, 36), slab, -t / 2, -0.1215, -t / 2),
    ];
    g.add(...below);
    g.add(mesh(new THREE.BoxGeometry(t, h, d + t, 1, 42, 116), sideMat, -w / 2 - t / 2, h / 2, -t / 2));
    g.add(mesh(new THREE.BoxGeometry(w, h, t, 132, 42, 1), backMat, 0, h / 2, -d / 2 - t / 2));
    // caps and skirting pick out the cutaway edge
    g.add(mesh(box(t + 0.02, 0.05, d + t + 0.02, 0.008, 0.1), trim, -w / 2 - t / 2, h + 0.02, -t / 2));
    g.add(mesh(box(w, 0.05, t + 0.02, 0.008, 0.1), trim, 0, h + 0.02, -d / 2 - t / 2));
    g.add(mesh(box(0.024, 0.13, d, 0.008, 0.08), trim, -w / 2 + 0.012, 0.065, 0));
    g.add(mesh(box(w, 0.13, 0.024, 0.008, 0.08), trim, 0, 0.065, -d / 2 + 0.012));
    // sockets
    const dark = matte("#39405f", 0.5);
    ([[-1.95, 0.34], [1.02, 0.34]] as [number, number][]).forEach(([x, y]) => {
        g.add(mesh(box(0.15, 0.085, 0.012, 0.005), trim, x, y, -d / 2 + 0.006));
        [-0.035, 0.035].forEach((k) => g.add(mesh(puck(0.021, 0.003, 0.001), dark, x + k, y, -d / 2 + 0.0105)));
    });
    return { g, below, floorMat, sideMat, backMat, trim, slab };
};

/** White radial falloff, used for lamp halos and the shade under the room. */
export const softSpot = () =>
    drawing(128, 128, (c) => {
        const r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, "rgba(255,255,255,0.9)");
        r.addColorStop(0.4, "rgba(255,255,255,0.28)");
        r.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = r;
        c.fillRect(0, 0, 128, 128);
    });

export const buildRoom = async (photo: THREE.Material, mirror: MirrorUniforms): Promise<Room> => {
    const pace = createPace();
    const root = new THREE.Group();
    const lamps = new THREE.Group();
    const pieces: THREE.Object3D[] = [];
    const put = (o: THREE.Object3D, x: number, y: number, z: number, turn = 0, scale = 1) => {
        const holder = new THREE.Group();
        holder.position.set(x, y, z);
        holder.rotation.y = turn;
        o.scale.multiplyScalar(scale);
        holder.add(o);
        root.add(holder);
        pieces.push(holder);
        return holder;
    };
    const left = -ROOM.w / 2;
    const back = -ROOM.d / 2;

    const wood = finish(matte("#e0ad78", 0.5), "wood");
    const woodUp = finish(matte("#d9a26c", 0.52), "wood", { axis: 1 });
    const dark = finish(matte("#23273c", 0.5), "powder");
    const white = finish(matte("#f1f2f6", 0.48), "powder", { relief: 0.08 });
    const ceramic = new THREE.MeshPhysicalMaterial({ color: "#f3f2ee", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    const terracotta = finish(matte("#c9784f", 0.85), "plaster", { scale: 2.5, relief: 0.2 });
    const steel = finish(new THREE.MeshStandardMaterial({ color: "#c3c8d4", roughness: 0.32, metalness: 0.95 }), "brushed", { axis: 1 });
    const paperWhite = matte("#f4efe3", 0.9);
    const linen = cloth("#e9e6df");
    const canvas = cloth("#2f3a86", 8);
    canvas.side = THREE.DoubleSide;
    const leafMat = leafMaterial("#4fae45");
    const leafLight = leafMaterial("#83cc5c");
    const stalk = matte("#5d9a48", 0.6);
    const hood = finish(matte("#1d2030", 0.85), "weave", { scale: 9, relief: 0.4 });
    hood.side = THREE.DoubleSide;
    const kit: Kit = { wood, dark, white, steel, ceramic, paper: paperWhite };
    const bulb = new THREE.MeshStandardMaterial({ color: "#fff6e6", emissive: "#ffe2b0" });
    const shell = buildShell(mirror);
    root.add(shell.g);

    await pace();
    // --- edit desk in the corner
    const screens = [editorScreen(), siteScreen()].map(
        (t) => new THREE.MeshStandardMaterial({ color: "#000000", roughness: 0.35, emissive: "#ffffff", emissiveMap: t })
    );
    const rug = mesh(puck(1.15, 0.03, 0.012).rotateX(-Math.PI / 2), finish(matte("#5fbf49", 1), "pile"));
    put(rug, -2.75, 0, back + 1.75);
    const desk = buildDesk({ white, wood, dark, steel, felt: cloth("#4c5470", 9), accent: matte(BRAND.green, 0.45), screens });
    const things = buildDeskThings(kit, bulb);
    things.position.y = 0.8655;
    const bin = buildBin(kit);
    bin.position.set(-0.95, 0, 0.12);
    desk.add(things, bin);
    put(desk, -2.95, 0, back + 0.6);
    put(buildChair(cloth(BRAND.indigo, 7), dark, steel), -2.75, 0, back + 1.75, 0.35);

    await pace();
    // --- shelf above the desk, with the megaphone on it
    const shelf = new THREE.Group();
    shelf.add(mesh(box(2.2, 0.045, 0.34, 0.008, 0.06), wood));
    [-0.85, 0.85].forEach((x) => shelf.add(mesh(box(0.022, 0.2, 0.022, 0.004), dark, x, -0.12, -0.15), mesh(box(0.022, 0.02, 0.28, 0.004), dark, x, -0.033, -0.02)));
    const horn = buildModel("megaphone");
    horn.scale.setScalar(0.3);
    horn.position.set(-0.62, 0.27, 0.02);
    horn.rotation.y = 1.75;
    shelf.add(horn);
    ([[0.06, 0.062, 0.38, BRAND.blue], [0.137, 0.085, 0.43, "#e8e2d2"], [0.212, 0.058, 0.35, BRAND.green], [0.288, 0.088, 0.4, BRAND.indigo], [0.36, 0.05, 0.33, "#d98f4e"]] as [number, number, number, string][]).forEach(([x, w, h, c]) => {
        const book = buildBook(w, h, 0.25, finish(matte(c, 0.7), "weave", { scale: 9, relief: 0.2, tint: 0.4 }), paperWhite);
        book.position.set(x, 0.0225, 0);
        shelf.add(book);
    });
    const leaning = buildBook(0.055, 0.37, 0.24, matte("#2f8fc4", 0.6), paperWhite);
    leaning.position.set(0.485, 0.028, 0);
    leaning.rotation.z = 0.2;
    shelf.add(leaning);
    const mini = buildPlant(0.25, 9, leafLight, ceramic, stalk, 2);
    mini.scale.setScalar(0.5);
    mini.position.set(0.86, 0.022, 0);
    shelf.add(mini);
    put(shelf, -3.1, 2.25, back + 0.19);

    await pace();
    // --- walls: mood board beside the desk, clock over the way to the set
    put(buildMoodboard(kit), left + 0.004, 1.95, back + 1.35, Math.PI / 2);
    put(buildClock(kit), 0.1, 2.42, back + 0.004);

    await pace();
    // --- photo corner
    const paper = finish(matte(BRAND.sky, 0.94), "plaster", { relief: 0.012, tint: 0.3 });
    paper.side = THREE.DoubleSide;
    const sweep = put(buildBackdrop(paper, dark, 3.3, 2.6, 2.9), 2.55, 0, back + 0.22);
    await pace();
    const set = new THREE.Group();
    // plaster plinths
    const plinth = finish(matte("#f3f0ea", 0.9), "plaster", { scale: 1.6, relief: 0.12 });
    set.add(mesh(box(0.72, 0.62, 0.72, 0.014, 0.05), plinth, 0, 0.31, 0), mesh(box(0.5, 0.3, 0.5, 0.012, 0.045), finish(matte(BRAND.indigo, 0.85), "plaster", { scale: 1.6, relief: 0.12 }), 0.72, 0.15, 0.22));
    const bottle = new THREE.Group();
    const tint = plastic(BRAND.green, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
    bottle.add(mesh(turned([[0, 0], [0.13, 0], [0.144, 0.006], [0.15, 0.02], [0.15, 0.1], [0.15, 0.2], [0.15, 0.3], [0.15, 0.37], [0.146, 0.4], [0.132, 0.425], [0.1, 0.44], [0.066, 0.448], [0.06, 0.455], [0.06, 0.475]], 80), tint));
    bottle.add(mesh(turned([[0.056, 0.47], [0.071, 0.472], [0.074, 0.478], [0.074, 0.58], [0.069, 0.587], [0.04, 0.588], [0, 0.588]], 64), plastic("#f4f1ea")));
    const ridges = new THREE.InstancedMesh(box(0.004, 0.09, 0.004, 0.0015), plastic("#f4f1ea"), 40);
    const turn = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) ridges.setMatrixAt(i, turn.makeRotationY((i / 40) * Math.PI * 2).multiply(new THREE.Matrix4().makeTranslation(0.0745, 0.528, 0)));
    bottle.add(ridges);
    bottle.position.set(-0.1, 0.62, 0.02);
    const jar = new THREE.Group();
    jar.add(mesh(turned([[0, 0], [0.118, 0], [0.128, 0.008], [0.13, 0.03], [0.13, 0.08], [0.128, 0.115], [0.12, 0.12]], 72), plastic("#f4f1ea")));
    jar.add(mesh(turned([[0.12, 0.122], [0.133, 0.124], [0.135, 0.13], [0.135, 0.185], [0.131, 0.193], [0.1, 0.195], [0.05, 0.195], [0, 0.195]], 72), finish(new THREE.MeshPhysicalMaterial({ color: "#f0cf9c", roughness: 0.34, metalness: 0.55 }), "brushed", { tint: 0.15, relief: 0.04 })));
    jar.position.set(0.2, 0.62, 0.14);
    const ball = mesh(new THREE.SphereGeometry(0.15, 32, 22), plastic(BRAND.leaf), 0.72, 0.45, 0.22);
    const tag = mesh(new THREE.CylinderGeometry(0.1512, 0.1512, 0.2, 48, 4, true, -0.9, 1.8), matte("#fbfaf6", 0.7), 0, 0.2, 0);
    const tagText = label("LIRO", 0.09, BRAND.indigo, 800);
    tagText.position.set(0, 0.2, 0.1535);
    bottle.add(tag, tagText);
    const disc = mesh(puck(0.52, 0.06, 0.01), finish(matte("#9bd47f", 0.85), "plaster", { scale: 1.6, relief: 0.1 }), 0.12, 0.78, -0.5);
    const tube = mesh(puck(0.07, 0.34, 0.03).rotateX(-Math.PI / 2), plastic(BRAND.blue), 0.42, 0, 0.62);
    const card = buildColourCard(kit);
    card.position.set(-0.42, 0, 0.62);
    card.rotation.y = 0.25;
    set.add(bottle, jar, ball, disc, tube, card);
    await pace();
    const products = put(set, 2.4, 0.015, back + 1.6, 0.12);

    const softGlow = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, emissive: "#fff3dd" });
    const lampAt: [number, number, number][] = [[0.5, 1.95, back + 1.05], [4.38, 2.05, back + 2.05]];
    const heads: THREE.Object3D[] = [];
    lampAt.forEach(([x, y, z], i) => {
        const stand = new THREE.Group();
        stand.add(buildTripod(y - 0.18, 0.46, dark, steel));
        const head = buildSoftbox(hood, dark, steel, softGlow);
        head.position.y = y;
        head.rotation.order = "YXZ";
        head.rotation.set(0.3, i ? -2.35 : 1.1, 0);
        stand.add(head);
        heads.push(head);
        put(stand, x, 0, z);
    });

    await pace();
    const shoot = new THREE.Group();
    shoot.add(buildTripod(1.12, 0.5, dark, steel));
    // fluid head with its pan handle
    shoot.add(mesh(puck(0.06, 0.04, 0.01).rotateX(-Math.PI / 2), dark, 0, 1.1, 0), mesh(box(0.1, 0.05, 0.12, 0.012), dark, 0, 1.165, 0), mesh(puck(0.03, 0.03, 0.008).rotateY(Math.PI / 2), steel, 0.05, 1.165, 0));
    const handle = mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.34, 14), steel, 0.05, 1.09, 0.2);
    handle.rotation.x = -1.15;
    const gripEnd = mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.12, 18), dark, 0.05, 1.035, 0.33);
    gripEnd.rotation.x = -1.15;
    shoot.add(handle, gripEnd);
    await pace();
    const pro = buildProCamera(photo, true);
    await pace();
    pro.root.scale.setScalar(0.42);
    pro.root.position.y = 1.42;
    pro.root.rotation.y = Math.PI;
    shoot.add(pro.root);
    put(shoot, 2.55, 0, back + 4.1, 0.1);

    await pace();
    // --- film slate leaning on a wooden crate
    const props = new THREE.Group();
    props.add(buildCrate(0.62, 0.28, 0.42, wood, steel));
    const board = buildSlate(dark, white, steel, BRAND.leaf);
    board.position.set(0, 0.3, 0.02);
    board.rotation.x = -0.12;
    props.add(board);
    put(props, 1.25, 0, back + 3.2, 0.5);

    await pace();
    // --- crew corner: director's chair, open lens case, tape, reflector, cables to the wall
    put(buildDirectorChair(kit, canvas, woodUp), 1.5, 0, 0.35, Math.PI - 0.35);
    await pace();
    put(buildGearCase(kit), 0.15, 0, back + 3.0, 0.75);
    const tape = buildTape(kit);
    put(tape, 3.75, 0, back + 3.75, 0.6);
    const bounce = buildReflector(kit);
    bounce.rotation.x = -0.2;
    put(bounce, 0.12, 0, back + 0.24, 0.06);
    const cables = new THREE.Group();
    cables.add(
        cord([[0.5, 0.62, back + 1.05], [0.47, 0.25, back + 1.08], [0.35, 0.01, back + 1.2], [0.05, 0.008, back + 1.15], [0.3, 0.008, back + 0.75], [0.85, 0.008, back + 0.5], [0.98, 0.03, back + 0.1], [0.985, 0.33, back + 0.03]], dark),
        cord([[4.38, 0.65, back + 2.05], [4.42, 0.2, back + 2.1], [4.5, 0.01, back + 2.3], [4.62, 0.008, back + 2.0], [4.55, 0.008, back + 1.3], [4.66, 0.008, back + 0.5]], dark)
    );
    put(cables, 0, 0, 0);

    await pace();
    // --- prints between the desk and the set
    const poster = (text: string, bg: string, ink: string) =>
        drawing(300, 400, (c) => {
            fill(c, bg, 0, 0, 300, 400);
            landscape(c, 30, 30, 240, 210);
            c.fillStyle = ink;
            c.font = "800 58px Inter, system-ui, sans-serif";
            c.fillText(text, 28, 312);
            fill(c, ink, 30, 338, 150, 12, 6);
        });
    const prints = new THREE.Group();
    ([["Grow", BRAND.white, BRAND.indigo, 0], ["Create", BRAND.indigo, "#ffffff", 0.78]] as [string, string, string, number][]).forEach(([t, bg, ink, x]) => {
        const art = mesh(new THREE.PlaneGeometry(0.52, 0.7), new THREE.MeshStandardMaterial({ map: poster(t, bg, ink), roughness: 0.6 }), x, 0, 0.0235);
        art.castShadow = false;
        // frame of four mitred bars round a paper mount
        prints.add(mesh(box(0.6, 0.79, 0.02, 0.002), paperWhite, x, 0, 0.012), art);
        [-1, 1].forEach((s) => prints.add(mesh(box(0.028, 0.86, 0.045, 0.005, 0.1), woodUp, x + s * 0.313, 0, 0.012), mesh(box(0.6, 0.028, 0.045, 0.005, 0.1), wood, x, s * 0.416, 0.012)));
    });
    put(prints, -1.32, 2.05, back + 0.03);

    await pace();
    // --- reel stand: ring light with a phone
    const ringGlow = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#eaf6ff" });
    const reel = new THREE.Group();
    reel.add(buildTripod(1.12, 0.42, dark, steel), mesh(new THREE.TorusGeometry(0.36, 0.042, 18, 96), ringGlow, 0, 1.5, 0.012), mesh(new THREE.TorusGeometry(0.36, 0.05, 18, 96), dark, 0, 1.5, -0.012), mesh(box(0.03, 0.4, 0.02, 0.006), dark, 0, 1.3, -0.03));
    const phone = buildModel("phone");
    phone.scale.setScalar(0.22);
    phone.position.set(0, 1.5, 0.02);
    reel.add(phone);
    put(reel, 3.6, 0, 3.15, 0.7);

    await pace();
    // --- sideboard with the record player, under the logo
    put(buildSideboard(kit), left + 0.26, 0, -0.75, Math.PI / 2);

    await pace();
    // --- left wall: the logo, then slats with shelves
    const logo = buildModel("logo");
    const logoMats: THREE.MeshPhysicalMaterial[] = [];
    logo.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
        if (!m) return;
        m.emissive = new THREE.Color("#ffffff");
        m.emissiveMap = m.map;
        logoMats.push(m);
    });
    put(logo, left + 0.16, 1.98, -0.75, Math.PI / 2, 0.66);

    const slats = new THREE.Group();
    for (let i = 0; i < 13; i++) slats.add(mesh(box(0.06, 2.5, 0.07, 0.006, 0.08), woodUp, -1.02 + i * 0.17, 1.4, 0));
    [[-0.55, 0.95, 0.9], [0.45, 1.6, 0.9], [-0.55, 2.25, 0.8]].forEach(([x = 0, y = 0, w = 1]) =>
        slats.add(mesh(box(w, 0.035, 0.32, 0.006, 0.05), white, x, y + 0.012, 0.19))
    );
    await pace();
    const chart = buildModel("chart");
    chart.scale.setScalar(0.3);
    chart.position.set(0.58, 1.9, 0.22);
    const shelfPlant = buildPlant(0.25, 9, leafMat, ceramic, stalk, 3);
    shelfPlant.scale.setScalar(0.55);
    shelfPlant.position.set(-0.7, 0.98, 0.22);
    const vase = mesh(
        turned([[0, 0], [0.06, 0], [0.068, 0.006], [0.095, 0.06], [0.108, 0.12], [0.1, 0.18], [0.07, 0.235], [0.045, 0.27], [0.042, 0.3], [0.055, 0.325], [0.05, 0.326], [0.036, 0.3]]),
        new THREE.MeshPhysicalMaterial({ color: BRAND.indigo, roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.08 }), -0.3, 0.98, 0.22
    );
    const cube = mesh(box(0.24, 0.24, 0.24, 0.04), plastic(BRAND.green), -0.6, 2.4, 0.2);
    const compact = buildModel("camera");
    compact.scale.setScalar(0.15);
    compact.position.set(-0.3, 2.41, 0.2);
    compact.rotation.y = -0.3;
    ([[0.05, 0.27, "#e8e2d2"], [0.105, 0.3, BRAND.sky], [0.16, 0.25, BRAND.indigo]] as [number, number, string][]).forEach(([x, h, c]) => {
        const b = buildBook(0.045, h, 0.2, matte(c, 0.7), paperWhite);
        b.position.set(x + 0.1, 1.63, 0.18);
        slats.add(b);
    });
    slats.add(chart, shelfPlant, vase, cube, compact);
    put(slats, left + 0.05, 0, 2.5, Math.PI / 2);

    await pace();
    // --- lounge
    put(buildCarpet(3.9, 2.5, finish(matte("#ccd3ea", 1), "pile"), matte("#f1eee6", 0.95)), -1.35, 0, 2.6);
    await pace();
    put(await buildSofa(linen, cloth("#5bb848", 6), cloth(BRAND.indigo, 6), cloth("#8fc7dd", 6), wood, pace), -1.2, 0, 1.5);
    await pace();
    const table = buildTable(wood, dark);
    const laptop = buildLaptop(steel, dark, screens[1]!);
    laptop.position.set(-0.08, 0.46, 0);
    laptop.rotation.y = 0.5;
    const cup = buildMug(ceramic, matte("#3b2417", 0.2));
    cup.position.set(0.3, 0.46, 0.14);
    const magazines = new THREE.Group();
    ([[BRAND.blue, 0.05], ["#f1ede2", -0.12]] as [string, number][]).forEach(([c, a], i) => {
        const m = mesh(box(0.2, 0.009, 0.27, 0.002), matte(c, 0.35), 0, 0.005 + i * 0.0095, 0);
        m.rotation.y = a;
        magazines.add(m);
    });
    magazines.position.set(0.12, 0.46, -0.32);
    magazines.rotation.y = -0.7;
    table.add(laptop, cup, magazines);
    put(table, -0.35, 0.028, 3.05);
    put(buildPouf(cloth(BRAND.leaf, 7), matte("#e0ad78", 0.5)), 0.42, 0.028, 3.45);

    await pace();
    // --- planter behind the sofa, floor plants
    const planter = new THREE.Group();
    [-1, 1].forEach((k) => {
        [0, 1, 2, 3].forEach((i) => planter.add(mesh(box(3.2, 0.112, 0.022, 0.004, 0.08), wood, 0, 0.09 + i * 0.12, k * 0.18)));
        planter.add(mesh(box(0.022, 0.48, 0.34, 0.004, 0.08), woodUp, k * 1.589, 0.27, 0));
        [-1.5, 1.5].forEach((x) => planter.add(mesh(box(0.05, 0.5, 0.02, 0.004, 0.1), dark, x, 0.25, k * 0.2)));
    });
    [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => {
        const p = buildPlant(0.7 + (i % 2) * 0.3, 15, i % 2 ? leafLight : leafMat, i % 2 ? ceramic : terracotta, stalk, i + 5);
        p.scale.setScalar(0.68);
        p.position.set(x, 0.22, 0);
        planter.add(p);
    });
    put(planter, -1.2, 0, 0.62);
    put(buildPlant(1.05, 24, leafMat, ceramic, stalk, 12), -0.65, 0, back + 0.55, 0, 1.15);

    await pace();
    // --- floor lamp by the sofa
    const shade = finish(new THREE.MeshStandardMaterial({ color: "#fbeeda", roughness: 0.95, emissive: "#ffc27a", side: THREE.DoubleSide }), "weave", { scale: 8, relief: 0.35 });
    const lamp = buildFloorLamp(shade, dark, bulb);
    put(lamp, 0.95, 0, 1.35);

    await pace();
    // --- practical lights and halos, only felt at night
    const lights: [THREE.PointLight, number][] = [];
    const practical = (color: string, power: number, reach: number, at: [number, number, number], casts = false) => {
        const l = new THREE.PointLight(color, 0, reach, 2);
        l.position.set(...at);
        l.castShadow = casts;
        if (casts) {
            l.shadow.mapSize.set(1024, 1024);
            l.shadow.camera.near = 0.08;
            l.shadow.camera.far = reach;
            l.shadow.radius = 5;
            l.shadow.bias = -0.004;
            l.shadow.normalBias = 0.02;
            l.shadow.autoUpdate = false;
        }
        lamps.add(l);
        lights.push([l, power]);
        return l;
    };
    const casters = [practical("#ffbe73", 9, 7, [0.95, 1.69, 1.35], true), practical("#ffe9c9", 13, 7, [0.95, 1.85, back + 1.32], true)];
    const rims: [THREE.PointLight, THREE.PointLight] = [practical("#8fb4ff", 4, 3.5, [-2.9, 1.5, back + 1.2]), practical("#7fe27a", 4, 4, [left + 0.75, 1.95, -0.75])];
    practical("#dff0ff", 4, 3, [3.7, 1.5, 3.5]);
    practical("#ffe9c9", 6, 4.5, [3.95, 1.95, back + 2.35]);

    const halo = softSpot();
    const halos: [THREE.Material, number][] = [];
    const addHalo = (color: string, size: number, power: number, at: [number, number, number]) => {
        const m = new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
        const s = new THREE.Sprite(m);
        s.position.set(...at);
        s.scale.setScalar(size);
        root.add(s);
        halos.push([m, power]);
    };
    lampAt.forEach(([x, y, z], i) => addHalo("#ffe6bd", 1.9, 0.5, [x + (i ? -0.25 : 0.25), y, z + (i ? -0.2 : 0.2)]));
    addHalo("#ffb765", 1.8, 0.5, [0.95, 1.68, 1.35]);
    addHalo("#cfe8ff", 1.5, 0.35, [3.62, 1.5, 3.2]);
    // the logo's glow lies flat on the wall behind it
    const wash = new THREE.MeshBasicMaterial({ map: halo, color: "#5fb7ff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
    const washPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.9), wash);
    washPlane.position.set(left + 0.03, 1.88, -0.75);
    washPlane.rotation.y = Math.PI / 2;
    root.add(washPlane);
    halos.push([wash, 0.55]);

    const day = { floor: "#ecd3ad", side: "#4156bd", back: "#eeeef2", trim: "#ffffff", slab: "#d9dcea" };
    const night = { floor: "#b59b7e", side: "#3d4aa6", back: "#8f97c4", trim: "#aab2dc", slab: "#5a6294" };
    const mix = (m: THREE.MeshStandardMaterial, k: keyof typeof day, n: number) => m.color.set(day[k]).lerp(new THREE.Color(night[k]), n);

    const setNight = (n: number) => {
        mix(shell.floorMat, "floor", n);
        mix(shell.sideMat, "side", n);
        mix(shell.backMat, "back", n);
        mix(shell.trim, "trim", n);
        mix(shell.slab, "slab", n);
        lights.forEach(([l, power]) => (l.intensity = power * n));
        halos.forEach(([m, power]) => (m.opacity = power * n * 0.5));
        screens.forEach((m) => (m.emissiveIntensity = 0.85 + n * 0.45));
        logoMats.forEach((m) => (m.emissiveIntensity = n * 1.35));
        softGlow.emissiveIntensity = 0.35 + n * 1.45;
        ringGlow.emissiveIntensity = 0.4 + n * 1.35;
        shade.emissiveIntensity = 0.06 + n * 1.35;
        bulb.emissiveIntensity = 0.2 + n * 5;
    };
    setNight(0);
    for (const piece of pieces) {
        await pace();
        pack(piece);
    }

    root.updateMatrixWorld(true);
    const beams: Beam[] = heads.map((head) => ({
        at: head.localToWorld(new THREE.Vector3(0, 0, -0.35)),
        to: head.getWorldDirection(new THREE.Vector3()),
        color: "#ffe9cc",
        power: 0.42,
        reach: 3.4,
        spread: 0.86,
    }));
    [-1, 1].forEach((up) => beams.push({ at: new THREE.Vector3(0.95, 1.68 - up * 0.12, 1.35), to: new THREE.Vector3(0, up, 0), color: "#ffb765", power: 0.13, reach: up > 0 ? 1.5 : 1.9, spread: 0.74 }));

    return { root, pieces, setNight, below: shell.below, beams, lamps, rims, casters, lens: pro.front, shoot, subject: [shell.g, sweep, products] };
};
