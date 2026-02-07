import { elementReady } from '../../utils/elementReady';

export async function moveTabs() {
    const tabs = await elementReady('.js-store-tabs');
    const container = await elementReady('.t-store__prod-popup__info');

    container.append(tabs);
}
