/** Hands the browser a turn, so taps and scrolling work between pieces of heavy setup. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Call `await pace()` inside long loops: it only pauses once `budget` ms of work have gone by. */
export const createPace = (budget = 10) => {
    let since = performance.now();
    return async () => {
        if (performance.now() - since < budget) return;
        await breathe();
        since = performance.now();
    };
};
