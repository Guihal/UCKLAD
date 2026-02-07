import { zoomObject } from './setZoom';

type ResizeObject = {
    element: HTMLElement;
    reqId: number;
};

const resizedElements: ResizeObject[] = [];
const className = 'guihal_scaled';

export function setAutoscaleToElement(element: HTMLElement, isFirst = true, isSetHeight = true): void {
    if (isFirst) {
        const obj = {
            element,
            reqId: 0,
        };
        if (isSetHeight) {
            let lastHeight = 0;
            let isFirst = false;
            const callback = () => {
                if (element.getBoundingClientRect().height !== lastHeight) {
                    if (!isFirst) {
                        setAutoscaleToElement(element, false);

                        lastHeight = element.getBoundingClientRect().height;
                    }

                    isFirst = false;
                } else {
                    isFirst = true;
                }

                obj.reqId = requestAnimationFrame(callback);
            };

            obj.reqId = requestAnimationFrame(callback);
            resizedElements.push(obj);
        }
    }
    if (isSetHeight) {
        if (!element.parentNode.classList.contains('guihal_parent')) {
            const parent = Object.assign(document.createElement('div'), {
                className: 'guihal_parent',
            });

            element.after(parent);
            parent.append(element);
        }

        const height = element.classList.contains(className)
            ? element.getBoundingClientRect().height
            : element.getBoundingClientRect().height * zoomObject.value;

        element.parentNode.style.setProperty('--height', `${height}px`);
        element.parentNode.classList.add(`${className}-parent`);
    }

    element.classList.add(className);
}

export function disableAutoscaleToElement(element: HTMLElement, isDelete = false): void {
    element.parentNode.style.setProperty('--height', 'auto');
    element.parentNode.classList.remove(`${className}-parent`);
    element.classList.remove(className);

    if (isDelete) {
        const index = resizedElements.findIndex((item) => item.element === element);

        if (index !== -1) {
            cancelAnimationFrame(resizedElements[index].reqId);
            resizedElements.splice(index, 1);
        }
    }
}

export function setAutoscaleToStandartBlocks() {
    const records = document.body.querySelector('#allrecords') as HTMLElement;
    if (!records) return;

    setCallbackOnRecords(records);
}

function setCallbackOnRecords(element: HTMLElement) {
    //@ts-ignore
    for (const children of element.children) {
        if (children.classList.contains('uc-unscalled') || children.dataset.recordType === '1002' || children.dataset.recordType === '706') {
            continue;
        }

        if (children.matches('header, footer')) {
            setCallbackOnRecords(children);
            continue;
        }

        if (children.matches('.r')) {
            if (children.dataset.recordType === '396' || children.dataset.recordType === '131') {
                continue;
            }

            if (children.children.length > 0) {
                if (children.children[0].matches('.t-store__prod-snippet__container')) {
                    continue;
                }
            }

            if (children.dataset.recordType === '702' || children.dataset.recordType === '985' || children.dataset.recordType === '978') {
                const popups = children.querySelectorAll(
                    '.t-popup, .t985__overlay, .t978__tooltip-menu, .t1002__wishlistwin, .t706__cartpage, .t706__sidebar',
                ) as unknown as HTMLDivElement[];
                popups.forEach((popup) => setAutoscaleToElement(popup, true, false));
                continue;
            }

            if (children.dataset.recordType === '451') {
                const header = children.querySelector('.t451__container');
                if (!header) continue;
                setAutoscaleToElement(header, true, false);
                continue;
            }

            setAutoscaleToElement(children);
        }
    }
}
