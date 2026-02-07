# UCKLAD - Project Documentation

**ВАЖНО:** НЕ ДЕЛАТЬ ПРОВЕРОК В КОНЦЕ ЗАДАЧИ (из-за тильды тесты делаются вручную)

## Project Overview

BasedPack — обертка над стандартными фильтрами Tilda для улучшения UX. Кастомные фильтры дублируются в navbar и popup.

**Tech Stack:**
- Build: Vite 7.3.0 + TypeScript 5.9.3 + SCSS
- Templating: EJS
- Runtime: Bun server (port 3001, CORS enabled)
- Package Manager: pnpm

## Structure

```
src/
  js/
    main.ts                    # Entry point
    filtersEntryPoint.ts        # Main logic
    controllers/               # Controller logic
      controller.ts            # Base controller
      PriceController.ts       # Price filters
      SortController.ts        # Sort filters
      ColorController.ts       # Color filters
      BarController.ts         # Navbar
      PopupController.ts       # Popup
    entities/                  # Filter entities
      Template.ts              # Base entity
      Checkbox.ts, Color.ts    # Checkboxes, colors
      PriceRange.ts, PriceInput.ts  # Price filters
      Avialable.ts, RadioSort.ts
    elementsGetters/          # DOM getters
    utils/                     # Utils (reactive, createElement, etc.)
  scss/
    components/
    _functions.scss            # z(), c(), t() functions
    _vars.scss
app/
plugins/
```

## Commands

```bash
pnpm install          # Install deps
npm run dev           # Dev mode (hot reload)
npm run build         # Production build
npm run build:watch   # Watch build
PAGE=main npm run build  # Build specific page
npm run preview       # Preview
```

## Architecture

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
- DOM-ready инициализация

## Key Features

- Интеграция с Tilda stores
- Система масштабирования через `--zoom`
- Multi-page build
- Double initialization (navbar + popup)

## Quick Reference

**Entry Points:**
- `src/js/main.ts` - initialization
- `src/js/filtersEntryPoint.ts` - main filter logic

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

## Solved Issues

- Clear buttons дублирование → `data-key` защита
- Context loss в handlers → стрелочные функции
- PriceInput mask порядок → `setBladeValue()` затем `setupMask()`
- Range sliders z-index → `updateRangeZIndex()` при min >= max-1 или max <= min+1

## Testing

- Ручное тестирование в Tilda
- Автотесты отсутствуют