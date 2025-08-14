import { useEffect, useRef, useCallback } from 'react';

/**
循环
 */
export function useGameLoop() {
    const runningRef = useRef(true);
    const frameRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number | null>(null);
    const callbacksRef = useRef<{ update?: (dt: number) => void; render?: (interpolation: number) => void }>({});

    const start = useCallback(() => {
        runningRef.current = true;
        lastTimeRef.current = null;
        if (frameRef.current == null) {
            frameRef.current = requestAnimationFrame(loop);
        }
    }, []);

    const stop = useCallback(() => {
        runningRef.current = false;
        if (frameRef.current != null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }
        lastTimeRef.current = null;
    }, []);

    const setCallbacks = useCallback((cb: { update?: (dt: number) => void; render?: (interpolation: number) => void }) => {
        callbacksRef.current = cb;
    }, []);

    const loop = (time: number) => {
        if (!runningRef.current) return;
        if (lastTimeRef.current == null) lastTimeRef.current = time;
        const dt = Math.min(50, time - lastTimeRef.current); // ms, cap to avoid huge jumps
        lastTimeRef.current = time;

        // update and render
        callbacksRef.current.update?.(dt);
        callbacksRef.current.render?.(dt / 16.67); // interpolation ratio

        frameRef.current = requestAnimationFrame(loop);
    };

    // auto-pause when page hidden
    useEffect(() => {
        function onVisibility() {
            if (document.hidden) stop();
            else start();
        }
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            document.removeEventListener('visibilitychange', onVisibility);
            stop();
        };
    }, [start, stop]);

    return { start, stop, setCallbacks, runningRef };
}
