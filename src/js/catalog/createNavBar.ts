/**
 * Функция создания навигационной панели для фильтров
 * Создает и возвращает элементы навигационной панели
 */

// Импорт утилиты для создания элементов
import { createElement } from "../utils/createElement";

/**
 * Функция создания навигационной панели для фильтров
 * @param catalog - HTML элемент каталога
 * @returns объект с элементами навигационной панели
 */
export function createNavBar(catalog: HTMLElement) {
  // Создаем обертку для левой части навигационной панели
  const navBarLeftWrapper = createElement("div", {
    className: "filters__nav-bar__wrapper filters__nav-bar__wrapper-left",
  });

  // Создаем обертку для правой части навигационной панели
  const navBarRightWrapper = createElement("div", {
    className: "filters__nav-bar__wrapper filters__nav-bar__wrapper-right",
  });

  // Создаем основной элемент навигационной панели
  const navBar = createElement("div", {
    className: "filters__nav-bar",
  });

  // Добавляем обертки в основной элемент навигационной панели
  navBar.append(navBarRightWrapper, navBarLeftWrapper);

  // Возвращаем объект с созданными элементами
  return {
    navBarLeftWrapper, // Левая обертка навигационной панели
    navBarRightWrapper, // Правая обертка навигационной панели
    navBar, // Основной элемент навигационной панели
  };
}
