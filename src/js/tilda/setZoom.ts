import { elementReady } from '../utils/elementReady';

export const zoomObject = { value: 1 };

export async function setZoom() {
    let scaled = document.querySelector('[style*="zoom"]:not(svg, html)') as HTMLDivElement;

    if (!scaled) {
        setTimeout(setZoom, 100);
        return;
    }

    const set = (zoom: number) => {
        document.documentElement.style.setProperty('--zoom', zoom.toString());
        zoomObject.value = zoom;
    };

    const callback = () => {
        let zoom = Math.max(Number(scaled.style.zoom));

        if (zoom > 0) {
            set(zoom);
            return;
        }

        zoom = Number(getComputedStyle(scaled).getPropertyValue('--zoom'));

        if (zoom > 0) {
            set(zoom);
            return;
        }

        set(1);
    };

    callback();

    const observer = new MutationObserver(callback);

    observer.observe(scaled, {
        attributes: true,
    });
}
