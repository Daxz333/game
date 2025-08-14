import { useEffect } from 'react';

export function useResponsive() {
    useEffect(() => {
        function updateRoot() {
            const docEl = document.documentElement;
            const vw = Math.max(docEl.clientWidth, window.innerWidth || 0);

            const base = 16;
            // vw 比例缩放 font-size（使 rem 适配）
            const newSize = Math.max(12, Math.min(20, base * (vw / 375)));
            docEl.style.fontSize = `${newSize}px`;
        }
        updateRoot();
        window.addEventListener('resize', updateRoot);
        return () => window.removeEventListener('resize', updateRoot);
    }, []);
}
