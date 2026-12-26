import type { Ref } from 'react';

/**
 * A canvas for decoration only: screen readers skip it, because the text beside it says the same.
 * The wrapper takes no space, so the canvas is laid out as a child of its parent.
 */
const SceneCanvas = ({ ref, className }: { ref?: Ref<HTMLCanvasElement>; className?: string }) => (
    <span aria-hidden="true" style={{ display: 'contents' }}>
        <canvas ref={ref} className={className} />
    </span>
);

export default SceneCanvas;
