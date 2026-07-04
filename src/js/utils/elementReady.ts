import { getElementByClassName } from "./getElementByClassName";

// Кешируем найденные элементы, а не промисы
const cache = new WeakMap<
  HTMLElement | Document,
  Map<string, HTMLElement>
>();

export async function elementReady(
  selector: string,
  parent: HTMLElement | Document = document.documentElement,
  getter: (selector: string) => HTMLElement = (selector) =>
    getElementByClassName(selector, parent),
): Promise<HTMLElement> {
  // Получаем или создаем Map для этого parent
  let parentMap = cache.get(parent);
  if (!parentMap) {
    parentMap = new Map();
    cache.set(parent, parentMap);
  }

  // Проверяем кешированный элемент
  const cached = parentMap.get(selector);
  if (cached && cached.isConnected) {
    // Элемент есть в кеше и все еще в DOM
    return Promise.resolve(cached);
  }

  // Если элемент был в кеше но удален из DOM - удаляем из кеша
  if (cached) {
    parentMap.delete(selector);
  }

  // Ищем элемент
  const element = getter(selector) as HTMLElement;
  if (element) {
    // Нашли сразу - кешируем и возвращаем
    parentMap.set(selector, element);
    return Promise.resolve(element);
  }

  // Элемента нет - ждем появления
  let observer: MutationObserver | null = null;

  return new Promise<HTMLElement>((resolve) => {
    observer = new MutationObserver(() => {
      const el = getter(selector) as HTMLElement;
      if (el) {
        // Нашли - кешируем и останавливаем observer
        parentMap!.set(selector, el);
        observer?.disconnect();
        resolve(el);
      }
    });

    observer.observe(parent, { childList: true, subtree: true });
  });
}

// Функция для очистки кеша при необходимости
export function clearElementCache(
  parent?: HTMLElement | Document,
  selector?: string
): void {
  if (!parent) {
    // Очистить весь кеш
    cache.delete(document.documentElement);
    return;
  }

  const parentMap = cache.get(parent);
  if (!parentMap) return;

  if (selector) {
    // Очистить конкретный селектор
    parentMap.delete(selector);
  } else {
    // Очистить все для этого parent
    cache.delete(parent);
  }
}

// Функция для проверки, есть ли элемент в кеше
export function isElementCached(
  selector: string,
  parent: HTMLElement | Document = document.documentElement
): boolean {
  const parentMap = cache.get(parent);
  if (!parentMap) return false;

  const cached = parentMap.get(selector);
  return !!(cached && cached.isConnected);
}
