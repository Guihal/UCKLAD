# UCKLAD - Project Documentation

**ВАЖНО:** НЕ ДЕЛАТЬ ПРОВЕРОК В КОНЦЕ ЗАДАЧИ (из-за тильды тесты делаются вручную)

## Project Overview

BasedPack — обертка над стандартными фильтрами Tilda для улучшения UX. Кастомные фильтры дублируются в navbar и popup. Также включает улучшения для страницы товара.

**Tech Stack:**
- Build: Vite 7.3.0 + TypeScript 5.9.3 + SCSS
- Templating: EJS
- Runtime: Bun server (port 3001, CORS enabled)
- Package Manager: pnpm
- Scripts runner: bunx

## Structure

```
src/
  js/
    main.ts                    # Entry point для каталога
    product.ts                 # Entry point для страницы товара
    catalog/                   # Логика фильтров (ранее в корне)
      filtersEntryPoint.ts     # Основная логика фильтров
      getNodes.ts              # DOM node management
      createClear.ts           # Кнопки очистки
      createNavBar.ts          # Навбар
      createPopup.ts           # Попап
      createPopupOpen.ts       # Обработчик открытия
      setHeaderHeight.ts       # Высота хедера
      setWishSvg.ts            # Wishlist SVG
    product/                   # Логика страницы товара (НОВОЕ)
      head.ts                  # Хедер товара (метки, wishlist)
      price.ts                 # Анимация цены
      accordion.ts             # Аккордеон
      additional.ts            # Дополнительные фичи
      images.ts                # Изображения
      getDataFromScript.ts     # Данные из Tilda
      types.ts                 # Типы
    controllers/               # Контроллеры фильтров
      controller.ts            # Базовый
      PriceController.ts
      SortController.ts
      ColorController.ts
      BarController.ts
      PopupController.ts
    entities/                  # Сущности фильтров
      Template.ts              # Базовая
      Checkbox.ts, Color.ts
      PriceRange.ts, PriceInput.ts
      Avialable.ts, RadioSort.ts, Radio.ts
    elementsGetters/          # DOM getters
    filtersUtils/             # Утилиты фильтров
    utils/                    # Общие утилиты
      reactive.ts             # Proxy реактивность
      createElement.ts         # Создание элементов
      elementReady.ts          # Ожидание элементов
      getElementByClassName.ts
      getElementByTagName.ts
      Tooltip.ts              # Тултипы
      Popup.ts                # Попап утилита
      Form.ts                 # Формы
      Accordion.ts            # Аккордеон
      Animator/               # Анимации
    tilda/                    # Интеграции Tilda
      setZoom.ts              # Zoom → --zoom CSS var
      setAutoscale.ts
      favoriteProducts/       # Избранные товары
      linkedColors/          # Связанные цвета
  scss/
    catalog/                  # Стили каталога
      _catalog-base.scss
      _catalog-grid.scss
    product/                  # Стили товара (НОВОЕ)
      _product-main.scss
      _product-info.scss
      _product-gallery.scss
      _product-accordion.scss
      _product-additional.scss
    components/
    _functions.scss          # z(), c(), t()
    _vars.scss
    _mixins.scss
  html/
    pages/
      main.html              # Каталог
      product.html           # Товар
app/                        # Output
plugins/
  vite-build-counter.ts    # Счетчик билдов
```

## Commands

```bash
pnpm install               # Установка зависимостей
npm run dev                # Dev mode (hot reload)
npm run build              # Production build
npm run build:watch        # Watch build
PAGE=main npm run build    # Сборка конкретной страницы
PAGE=product npm run build # Сборка страницы товара
npm run preview            # Preview
```

## Architecture

**Multi-page:**
- `main.ts` → каталог (фильтры)
- `product.ts` → страница товара

**Components:**
- Controllers — управляют группами фильтров
- Entities — отдельные элементы (чекбокс, цвет, цена)
- Reactive System — синхронизация через Proxy
- Tilda Integration — работа с `.t951`, `.t-store__filter__item_*`

**SCSS:**
- `z($val)` — масштабирование через `--zoom`
- `c($name)` — цвета
- `t($fs, $lh, $cName, $fw)` — типографика

**JavaScript:**
- ESNext модули
- Proxy-based реактивность
- Двусторонняя синхронизация Tilda ↔ кастомные
- Debounce для оптимизации
- Pointer events для drag'n'drop

## Key Features

- Интеграция с Tilda stores
- Система масштабирования через `--zoom` (setZoom.ts)
- Multi-page build (PAGE=main/product)
- Double initialization (navbar + popup)
- Анимация цены на странице товара
- Tooltip с pointer events
- Build counter plugin

## Quick Reference

**Entry Points:**
- `src/js/main.ts` — каталог
- `src/js/product.ts` — товар
- `src/js/catalog/filtersEntryPoint.ts` — логика фильтров

**Controllers:** управляют поведением фильтров  
**Entities:** представляют элементы фильтров  
**Getters:** определяют отображение элементов  
**Utils:** вспомогательные функции

**Sync:** двусторонняя синхронизация через реактивность (tElement ↔ controller entities)

**Specifics:**
- PriceController: CSS vars `--price-min-percent`, `--price-max-percent`
- Custom Range Sliders: pointer events (pointerdown/move/up)
- Clear buttons: защита через `data-key` атрибуты
- Z-index: метод `updateRangeZIndex()` для граничных значений
- PriceInput: сначала `setBladeValue()`, потом `setupMask()`

## Solved Issues

- Clear buttons дублирование → `data-key` защита
- Context loss в handlers → стрелочные функции
- PriceInput mask порядок → `setBladeValue()` затем `setupMask()`
- Range sliders z-index → `updateRangeZIndex()` при min >= max-1 или max <= min+1

## Testing

- Ручное тестирование в Tilda
- Автотесты отсутствуют
- ~10,500+ билдов
