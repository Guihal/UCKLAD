export function setupLazyLoading(container, classNames, rootMargin = '20%') {
    if (container.dataset.lazyLoaded) return;
    container.dataset.lazyLoaded = 'true';

    const visibilityChange = (isVisible: boolean, element: Element) => {
        if (isVisible) {
            element.classList.add('visible');
        } else {
            element.classList.remove('visible');
        }
    };

    const isVisibleStart = (element: HTMLElement) => {
        const bounds = element.getBoundingClientRect();
        const isVisible = (bounds.top < 0 && bounds.bottom < 0) || (bounds.top > window.innerHeight && bounds.bottom > window.innerHeight);

        return !isVisible;
    };

    const observer = new IntersectionObserver(
        (entries) => {
            for (let i = 0; i < entries.length; i++) {
                const entry = entries[i];
                visibilityChange(entry.isIntersecting, entry.target);
            }
        },
        { rootMargin: rootMargin, threshold: 0 },
    );

    // Функция для обработки элементов
    function processElements() {
        classNames.forEach((className: string) => {
            const elements = container.getElementsByClassName(className);
            for (let i = 0; i < elements.length; i++) {
                const element = elements[i];
                if (!element) continue;
                if (!element.dataset.observed) {
                    element.dataset.observed = 'true';
                    observer.observe(element);
                    const time = performance.now();
                    visibilityChange(isVisibleStart(element), element);
                }
            }
        });
    }

    processElements();

    const mutationObserver = new MutationObserver(processElements);

    mutationObserver.observe(container, {
        childList: true,
        subtree: true,
    });
}
