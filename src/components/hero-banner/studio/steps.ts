/** The hero's story, in scroll progress (0 to 1). `from`/`to` say when each text is on screen. */
export const STEPS = [
    { name: "Studio", rest: 0, from: -1, to: 0.075 },
    { name: "Shoot", rest: 0.175, from: 0.12, to: 0.235 },
    { name: "Lens", rest: 0.375, from: 0.325, to: 0.44 },
    { name: "Screen", rest: 0.57, from: 0.508, to: 0.62 },
    { name: "Edit", rest: 0.775, from: 0.672, to: 0.822 },
    { name: "Brand", rest: 1, from: 0.88, to: 2 },
] as const;

/** Where the camera passes into the lens, and out through the photo. */
export const INTO_LENS = 0.3;
export const OUT_OF_LENS = 0.475;
