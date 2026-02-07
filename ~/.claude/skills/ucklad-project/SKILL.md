---
name: ucklad-project
description: UCKLAD - обертка над фильтрами Tilda для улучшения UX. Двойная инициализация navbar+popup, реактивная синхронизация, Controller/Entity архитектура.
---

# UCKLAD Project Skill

Проект - обертка над стандартными фильтрами Tilda для улучшения UX. Кастомные фильтры дублируются в navbar и popup.

## Tech Stack
- Build: Vite 7.3.0 + TypeScript 5.9.3 + SCSS
- Templating: EJS
- Runtime: Bun server (port 3001, CORS enabled)
- Package Manager: pnpm

## Architecture

### Controllers
- Базовый: `src/js/controllers/controller.ts`
- PriceController `src/js/controllers/PriceController.ts` - ценовые фильтры
- ColorController `src/js/controllers/ColorController.ts` - цветовые фильтры
- BarController `src/js/controllers/BarController.ts` - navbar
- PopupController `src/js/controllers/PopupController.ts` - popup
- SortController `src/js/controllers/SortController.ts` - сортировка

### Entities
- TemplateEntity `src/js/entities/Template.ts` - базовая сущность
- Checkbox, Color, PriceInput, PriceRange, Avialable, RadioSort

### ElementsGetters
- navBarGetter, popupGetter, avialableGetter

### Reactive System
- Реализована через Proxy в `src/js/utils/reactive.ts`
- Используется для синхронизации состояний между компонентами

## Dual Initialization
**Важно:** Двойная инициализация контроллеров (navbar + popup) - это НЕ баг, а фича для одновременной работы обоих областей.

## Synchronization System

### Key Methods
- `syncNodeFromTEl()` - синхронизация кастомных элементов из Tilda
- `syncTElFromNode()` - синхронизация Tilda элементов из кастомных
- `syncAll()` - массовая синхронизация всех контроллеров с одним ключом

## Critical Bug Patterns

### 1. Context Loss in Event Handlers
**Проблема:** При передаче методов в `addEventListener` теряется контекст `this`

**Решение:** Использовать стрелочные функции
```typescript
const handler = () => this.method();
elem.addEventListener(event, handler);
```

### 2. PriceInput Mask Order
**Проблема:** `setupMask()` перед `setBladeValue()` приводит к bladeValue = 0

**Решение:** Сначала `setBladeValue()`, потом `setupMask()`

### 3. Clear Button Duplication
**Проблема:** Кнопки очистки дублируются при двойной инициализации

**Решение:** Защита через `data-key` атрибут в `createClear()` контроллера

## PriceController Features

- CSS переменные: `--price-min-percent`, `--price-max-percent` (0-100%)
- `updateRangeZIndex()`: меняет z-index при граничных значениях (min >= max-1 или max <= min+1)
  - граничный ползунок = 10, минимальный = 2, максимальный = 1
- Кастомные ползунки через pointer events (pointerdown/move/up)

## SCSS Functions, Mixins & Variables

### Variables (_vars.scss)

```scss
$content-padding: 100px;
$content-width: 1520px;
$content-width-mob: 430px;

$colors: (
  "black": #141315,
  "gray": #70707a,
  "gray-light": #e0e0e0,
  "white": #f8f6f3,
);
```

### Functions

- **`z($val)`** - масштабирование через CSS переменную `--zoom`
  ```scss
  width: z(20px);  // -> calc(20px * var(--zoom))
  ```

- **`c($name)`** - получение цвета из карты `$colors`
  ```scss
  color: c("black");  // -> #141315
  background: c("gray-light");
  ```
  Доступные цвета: black, gray, gray-light, white

- **`t($fs: 15px, $lh: 1, $cName: "black", $fw: 400)`** - типографика
  ```scss
  @include t(15px, 1.5, "black", 500);
  // Устанавливает: color, font-family, font-size, font-weight, line-height
  ```

### Mixins

- **`export-fluid()`** - экспорт переменных размеров в CSS custom properties
  ```scss
  @include export-fluid();  // :root { --key: value }
  ```

- **`hover()`** - hover только для устройств с указателем
  ```scss
  @include hover {
    background: red;
  }
  ```

- **`active()`** - стили при нажатии
  ```scss
  @include active {
    transform: scale(0.98);
  }
  ```

- **`media($condition)`** - медиа-запрос с условием
  ```scss
  @include media("(max-width: 768px)") { }
  ```

- **`media-pc($thr: "max-width")`** - адаптив для desktop (>1520px)
  ```scss
  @include media-pc('min-width') { }
  ```

- **`media-tablet($thr: "max-width")`** - адаптив для tablet (<=768px)
  ```scss
  @include media-tablet() { }
  ```

- **`media-mob($thr: "max-width")`** - адаптив для mobile (<=480px)
  ```scss
  @include media-mob() { }
  ```

- **`reset-pm()`** - сброс padding/margin !important
  ```scss
  @include reset-pm();
  ```

- **`btn-reset()`** - пустой миксин для кнопок (заглушка)

### CSS Variables

- `--zoom` - масштабирование (используется в функции z())
- `--header-height` - высота хедера
- `--document-top` - смещение документа (0 или 32px для admin-bar)
- `--accordion-content-height` - высота контента аккордеона
- `--price-min-percent`, `--price-max-percent` - проценты для ползунков цены
- `--tooltip-bound-left`, `--tooltip-bound-right` - границы тултипа
- `--tooltip-bound-top`, `--tooltip-bound-bottom` - границы тултипа
- `--container-padding` - отступы контейнера
- `--transition-timing-def` - дефолтный тайминг переходов
- `--t-text-font` - шрифт текста (Arial)

## Tilda Selectors

- `.t951` - основной класс каталога
- `.t-store__filter__item_price` - ценовой фильтр
- `.t-store__filter__item_checkbox` - чекбоксный фильтр
- `.t-store__filter__item_available` - фильтр наличия
- `.js-store-filter-pricemin/.js-store-filter-pricemax` - поля цены
- `.t-store__filter__range_min/.t-store__filter__range_max` - ползунки цены

## Custom Range Sliders

**Архитектура:**
- Thumb: `div.filters__price-range-thumb` - визуальный ползунок
- Track: `div.filters__price__visual-track` - трек для вычислений
- Progress: `div.filters__price__progress` - заливка между ползунками
- Скрытый input: `input.filters__price-range-hidden` для синхронизации с Tilda

**Pointer Events:**
- `handleDragStart`: устанавливает `isDragging = true`
- `handleDragMove`: вычисляет процент позиции через `track.getBoundingClientRect()`
- `handleDragEnd`: вызывает `syncAll()` и `updateRangeZIndex()`

## Build System

```bash
npm run dev          # Dev mode with hot reload
npm run build        # Production build
npm run build:watch  # Watch build
PAGE=main npm run build  # Build specific page
```

## Dependencies

- imask ^7.6.1 - маска для числовых полей
- ts-debounce ^4.0.0 - debounce для событий
- greenlet ^1.1.0 - web workers
- tinypool ^2.1.0 - thread pool
- glob ^13.0.0 - поиск файлов

## Key Files

- `src/js/main.ts` - entry point
- `src/js/filtersEntryPoint.ts` - main filter logic
- `src/js/getNodes.ts` - извлечение узлов Tilda (критична для инициализации)

## UI Components Patterns

### Popup
- Классы: `.popup`, `.popup__wrapper`, `.popup__show`
- CSS переменные: `--filter`, `--bg-wrapper`, `--text-color`, `--pd-wrapper`, `--z-index`, `--tr`
- Состояния: `opacity: 0` (скрыт), `opacity: 1` (показан)
- `pointer-events: none/all` для управления кликами

### Accordion
- Классы: `.accordion`, `.accordion_btn`, `.accordion_icon`, `.accordion__content`, `.accordion__content-inner`
- CSS переменная: `--accordion-content-height` - вычисляется через JS
- Состояния:
  - `.accordion--open` - открытое состояние (icon rotate: 45deg)
  - `.accordion__content.animated` - показан контент (max-height: var(--accordion-content-height))
  - Скрыт: `max-height: 0`, `opacity: 0`

### Tooltip
- Классы: `.tooltip`, `.tooltip_btn`, `.tooltip__content`
- Модификаторы: `.tooltip.open`, `.tooltip__content.top`, `.tooltip__content.mobile`, `.tooltip__content.right-align`
- CSS переменные: `--tooltip-bound-left/top/right/bottom`
- Особенности:
  - Кнопка имеет hover эффект с подчеркиванием
  - `content` скрывается через `display: none` → `display: flex` с `transition-behavior: allow-discrete`
  - Поддержка мобильной версии (фиксированный bottom popup)

### Checkbox Filter
- Классы: `.filter__checkbox`, `.filter__checkbox_indicator`, `.filter__checkbox_text`
- Состояние через `:has(input:checked)`:
  - Индикатор: `background: c("black")`, SVG display: block
  - SVG stroke: `c("white")` (checked) или `c("gray")` (hover)

### Price Range
- Классы: `.filters__price-range`, `.filters__price__range-wrapper`, `.filters__price__visual-track`, `.filters__price__progress`
- Thumb: `.filters__price-range-thumb`
  - Позиционирование: `absolute`, `top: z(12px)`, `transform: translate(-50%, -50%)`
  - Увеличение при hover: `scale(1.1)`
  - Уменьшение при active: `scale(1.15)`, `cursor: grabbing`
- CSS переменные: `--price-min-percent`, `--price-max-percent`
- Input: `.filters__price-input` - поля ввода с `@include reset-pm()`, padding `z(10) z(13px)`

### Transitions & Animations
- `transition-behavior: allow-discrete` - для плавных переходов display
- `@starting-style` - начальное состояние для анимации появления
- Keyframes в _global.scss: `show`, `hide`, `rotate`, `shadowPulse`

## Testing

Ручное тестирование в Tilda интерфейсе. Автотесты отсутствуют.

## Commands

```bash
pnpm install          # Install deps
npm run dev           # Dev mode (hot reload)
npm run build         # Production build
```