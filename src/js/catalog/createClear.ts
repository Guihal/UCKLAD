/**
 * Функция создания элемента очистки фильтров
 * Создает и возвращает элементы для очистки фильтров
 */

// Импорты
import { TemplateEntity } from "../entities/Template"; // Базовая сущность фильтра
import { createElement } from "../utils/createElement"; // Утилита создания элементов

/**
 * Функция создания элемента очистки фильтров
 * @param catalog - HTML элемент каталога
 * @param allEntities - массив всех сущностей
 * @param navBar - элемент навигационной панели
 * @returns объект с внутренним элементом и оберткой элемента очистки
 */
export function createClear(
  catalog: HTMLElement,
  allEntities: TemplateEntity[],
  navBar: HTMLElement,
) {
  // Защита от дублирования: если обертка очистки уже существует внутри каталога,
  // повторно не создавать её и вернуть существующий узел.
  const existingWrapper = catalog.querySelector(".filters__clear__wrapper") as
    | HTMLElement
    | null;
  if (existingWrapper) {
    const existingInner = existingWrapper.querySelector(
      ".filters__clear__inner",
    ) as HTMLElement | null;
    return { clearInner: existingInner ?? existingWrapper, clearWrapper: existingWrapper };
  }

  // Создаем обертку для элемента очистки
  const clearWrapper = createElement("div", {
    className: "filters__clear__wrapper",
  });

  // Создаем внутренний элемент для кнопок очистки
  const clearInner = createElement("div", {
    className: "filters__clear__inner",
  });

  // Создаем кнопку "Очистить всё"
  const clearAllButton = createElement("div", {
    className: "filters__clear__all",
    innerHTML: "<span>Очистить всё</span>",
  });

  // Добавляем обработчик клика для очистки всех фильтров
  clearAllButton.addEventListener("click", () => {
    // Сбрасываем состояние всех сущностей
    allEntities.forEach((entity) => entity.reset());
  });

  // Добавляем внутренний элемент и кнопку к обертке
  clearWrapper.append(clearInner, clearAllButton);

  // Добавляем обертку после навигационной панели
  // Если навигационная панель уже содержит элемент очистки, второй вызов не нужно
  if (!catalog.querySelector(".filters__clear__wrapper")) {
    navBar.after(clearWrapper);
  }

  // Возвращаем объект с внутренним элементом и оберткой
  return { clearInner, clearWrapper };
}
