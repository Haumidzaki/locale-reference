# TASK SPEC: Locale Reference Web App

## Обзор

Одностраничное веб-приложение для просмотра справочника локалей (18 записей).
Каждая локаль содержит: код (ISO 639 + ISO 3166), язык и страну, валюту и TLD, флаг страны, опционально таймзону и столицу.

**Стек:** React + TypeScript (Vite) — фронтенд, Python + FastAPI — бэкенд, CSS Modules — стилизация.

---

## 1. Модель данных / TypeScript интерфейсы

```typescript
export interface Locale {
  code: string;          // ISO 639 + ISO 3166, напр. "en-AU"
  language: string;      // напр. "English"
  country: string;       // напр. "Australia"
  currency: string;      // напр. "AUD"
  tld: string;           // напр. ".au"
  countryCode: string;   // ISO 3166-1 alpha-2, напр. "AU"
  timezone?: string;     // опционально, напр. "Australia/Sydney"
  capital?: string;      // опционально, напр. "Canberra"
  region?: string;       // для фильтрации по региону, напр. "Oceania"
}

export interface LocaleFilters {
  search?: string;
  region?: string;
}
```

✅ Реализовано в `src/types/index.ts`

---

## 2. Структура папок

```
locale-ref/
├── index.html                           # ✅ CDN flag-icons подключён
├── package.json                         # ✅ скрипты dev, build
├── vite.config.ts                       # ✅ Vite + proxy на Express
├── tsconfig.json                        # ✅
├── tsconfig.node.json                   # ✅
├── src/
│   ├── main.tsx                         # ✅
│   ├── App.tsx                          # ✅ корневой компонент
│   ├── App.module.css                   # ✅
│   ├── components/
│   │   ├── Header/                      # ✅
│   │   │   ├── Header.tsx
│   │   │   └── Header.module.css
│   │   ├── SearchBar/                   # ✅
│   │   │   ├── SearchBar.tsx
│   │   │   └── SearchBar.module.css
│   │   ├── FilterBar/                   # ✅
│   │   │   ├── FilterBar.tsx
│   │   │   └── FilterBar.module.css
│   │   ├── LocaleTable/                 # ✅ таблица вместо сетки карточек
│   │   │   ├── LocaleTable.tsx
│   │   │   └── LocaleTable.module.css
│   │   └── StatusState/                 # ✅
│   │       ├── LoadingSkeleton.tsx
│   │       ├── ErrorMessage.tsx
│   │       ├── EmptyState.tsx
│   │       └── StatusState.module.css
│   ├── hooks/
│   │   ├── useLocales.ts                # ✅
│   │   ├── useRegions.ts                # ✅
│   │   ├── useFilters.ts                # ✅
│   │   └── useTheme.ts                  # ✅
│   ├── types/
│   │   └── index.ts                     # ✅
│   └── utils/
│       ├── api.ts                       # ✅ с режимом заглушек (USE_MOCKS)
│       └── mockData.ts                  # ✅ 18 локалей, фильтрация, регионы
├── server/                              # ✅ Python FastAPI бэкенд
│   ├── __init__.py
│   ├── main.py                          # FastAPI app, CORS, exception_handler
│   ├── schemas.py                       # Pydantic-модели Locale, LocaleFilters
│   ├── data.py                          # Загрузка + кэширование (@lru_cache), фильтрация
│   ├── requirements.txt                 # fastapi, uvicorn
│   ├── data/
│   │   └── locales.json                 # 18 локалей
│   └── routes/
│       ├── __init__.py
│       ├── locales.py                   # GET /api/locales, GET /api/locales/{code}
│       └── regions.py                   # GET /api/regions
```

---

## 3. Компонентное дерево React

```
<App>
  <Header>
    <h1> "Locale Reference" </h1>
    <ThemeToggle />
  </Header>

  <SearchBar>
    <input />                     (поиск: совпадает с code, language, country)
  </SearchBar>

  <FilterBar>
    <select> region               (дропдаун: "All", "Europe", "Asia", ...)
    активный фильтр badge
  </FilterBar>

  <LocaleTable>                   ← таблица, не сетка карточек
    <LoadingSkeleton />           (пока загружается)
    <ErrorMessage />              (при ошибке запроса)
    <EmptyState />                (когда фильтры не дали результатов)
    <tr> ×N                       (строка таблицы для каждой локали)
      <td> flag-icons CDN
      <td> locale code
      <td> language
      <td> country
      <td> currency
      <td> TLD
    </tr>
  </LocaleTable>

  <Footer>
</App>
```

### Пропсы компонентов

```typescript
interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

interface FilterBarProps {
  regions: string[];
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  activeFilterCount: number;
  onClearFilters: () => void;
}

interface LocaleTableProps {              ← переименовано из LocaleGridProps
  locales: Locale[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  searchTerm?: string;
  selectedRegion?: string;
}

interface LoadingSkeletonProps {
  count?: number;                         // по умолч. 10
}

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

interface EmptyStateProps {
  searchTerm?: string;
  region?: string;
  onClearFilters: () => void;
}
```

✅ Все компоненты реализованы

---

## 4. FastAPI

| Метод | Путь | Описание | Параметры |
|-------|------|----------|-----------|
| GET | `/api/locales` | Список локалей с фильтрацией | `?search=` (substring), `?region=` (exact) |
| GET | `/api/locales/:code` | Одна локаль по коду | — |
| GET | `/api/regions` | Уникальные регионы | — |

**Ответ `GET /api/locales`:** `Locale[]` (через `response_model=list[Locale]`)
**Ответ `GET /api/locales/:code`:** `Locale` или `404 { "error": "Locale not found" }`
**Ответ `GET /api/regions`:** `string[]`

✅ Реализовано на Python FastAPI. `USE_MOCKS = false` в `api.ts` — фронт ходит на реальный сервер.

### Серверная фильтрация (реализована в `server/data.py`)

```python
def filter_locales(
    search: str | None = None,
    region: str | None = None,
) -> list[dict]:
    locales = load_locales()
    if search:
        q = search.lower()
        locales = [
            loc for loc in locales
            if q in loc.get("code", "").lower()
            or q in loc.get("language", "").lower()
            or q in loc.get("country", "").lower()
        ]
    if region:
        locales = [loc for loc in locales if loc.get("region") == region]
    return locales
```

---

## 5. Управление состоянием фильтров

**Подход:** React `useState` (без URL-параметров).

- `rawSearch` — мгновенное значение поля ввода
- `search` — debounced (300ms) значение для API
- `region` — выбранный регион
- `clearFilters()` — сброс всех фильтров
- `activeFilterCount` — количество активных фильтров

⚠️ Реализовано частично (без подключения к бэкенду, через мок-данные).
Будет доработано в Мильстоуне 3.

---

## 6. Паттерн загрузки данных

- Кастомный хук `useLocales(filters)` с `useEffect` + `AbortController` ✅
- Кастомный хук `useRegions()` для загрузки списка регионов ✅
- Vite proxy: `/api` → `http://localhost:3001` (настроен, но бэкенд пока не запущен) ✅
- `api.ts` — обёртка над fetch с типизацией и режимом заглушек ✅

---

## 7. Отображение флагов

**Используется `flag-icons` CDN** вместо самодельной утилиты.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flag-icons/css/flag-icons.min.css">
<!-- <span class="fi fi-{countryCode.toLowerCase()}"> -->
```

Подключён в `index.html`. Класс строится по `countryCode`: `en-AU` → `fi fi-au`.

✅ Реализовано

---

## 8. Состояния загрузки / ошибки / пустоты

| Состояние | Компонент | Поведение |
|-----------|-----------|-----------|
| Загрузка | `<LoadingSkeleton>` | 10 строк-скелетов с CSS pulse-анимацией |
| Ошибка | `<ErrorMessage>` | Сообщение об ошибке + кнопка "Retry" |
| Пусто (нет результатов) | `<EmptyState>` | "No locales found" + "Clear all filters" |
| Успех | `<tr>` ×N | Строки таблицы |


---

## 9. Стилизация

### CSS Modules
Каждый компонент имеет свой `.module.css` файл. Имена классов в camelCase. ✅

### Цветовая палитра (из образца)

#### Тёмная тема
- Фон: `#0f172a`
- Карточки/инпуты: `#1e293b`
- Границы: `#334155`
- Текст: `#e2e8f0`
- Мутный текст: `#8b98b1`
- Акцент: `#6366f1`

#### Светлая тема
- Фон: `#ffffff`
- Карточки/инпуты: `#f8fafc`
- Границы: `#e2e8f0`
- Текст: `#0f172a`
- Мутный текст: `#64748b`
- Акцент: `#6366f1`

### Тёмная/светлая тема
- CSS custom properties на `:root` и `[data-theme="dark"]` ✅
- Хук `useTheme()`: localStorage → `prefers-color-scheme` → `data-theme` на `<html>` ✅
- Переключение через кнопку в Header ✅

### Адаптивность
- Таблица с горизонтальным скроллом на узких экранах (overflow-x: auto) ✅
- На десктопе — полноразмерная таблица ✅

### Дизайн строки таблицы
```
┌─────────┬────────┬──────────┬───────────────┬──────────┬──────┐
│  🇦🇺    │ en-AU  │ English  │ Australia     │ AUD      │ .au  │
│  (flag) │ (accent│          │               │          │      │
│         │  mono) │          │               │          │      │
├─────────┼────────┼──────────┼───────────────┼──────────┼──────┤
│  🇬🇧    │ en-GB  │ English  │ United Kingdom│ GBP      │ .uk  │
└─────────┴────────┴──────────┴───────────────┴──────────┴──────┘
```

✅ Реализовано в `LocaleTable`

---

## 10. Мильстоуны

### Мильстоун 1 — Бэкенд (FastAPI + данные) ✅

✅ **Выполнен.** Backend на Python FastAPI. Фронт переключён на реальный API (`USE_MOCKS = false`).

**Выполненные задачи:**
1. ✅ Создан `server/` проект (Python + FastAPI + uvicorn)
2. ✅ Созданы Pydantic-модели (`server/schemas.py`)
3. ✅ Создан JSON с 18 локалями (`server/data/locales.json`)
4. ✅ Реализован `server/data.py` (загрузка с `@lru_cache`, фильтрация)
5. ✅ Реализованы роуты: `locales.py`, `regions.py`
6. ✅ Создан `server/main.py` (порт 3001, CORS из env, глобальный exception_handler)
7. ✅ Обновлены npm-скрипты (`npm run dev` запускает и фронт, и бэкенд)
8. ✅ Удалены устаревшие Express/Node зависимости из `package.json`

**План проверки:**
1. Сервер запускается на порту 3001
2. `GET /api/locales` возвращает 18 локалей
3. `GET /api/locales?search=aus` возвращает en-AU
4. `GET /api/locales?region=Asia` фильтрует по региону
5. `GET /api/locales/en-GB` возвращает конкретную локаль
6. `GET /api/locales/xx-XX` возвращает 404
7. `GET /api/regions` возвращает уникальные регионы
8. Комбинированный фильтр `?search=chi&region=Asia` работает
9. Пустой результат поиска возвращает `[]`

---

### Мильстоун 2 — Фронтенд (React + компоненты + стили) ✅

**Задачи:**
1. ✅ Инициализировать Vite с react-ts шаблоном
2. ✅ Настроить Vite proxy на `localhost:3001`
3. ✅ Глобальные стили с CSS custom properties для темы (палитра из образца)
4. ✅ Утилиты: `api.ts` (с заглушками), `mockData.ts`
5. ✅ TypeScript интерфейсы
6. ✅ Кастомные хуки: `useLocales`, `useRegions`, `useTheme`, `useFilters`
7. ✅ Компоненты состояний: `LoadingSkeleton`, `ErrorMessage`, `EmptyState`
8. ✅ Флаги через CDN `flag-icons`
9. ✅ Компонент `LocaleTable` (таблица вместо карточек)
10. ✅ Компонент `SearchBar`
11. ✅ Компонент `FilterBar`
12. ✅ Компонент `Header`
13. ✅ Корневой компонент `App`
14. ✅ Скрипты для запуска (`npm run dev` — только фронтенд)

**Проверено:**
1. ✅ Приложение грузится на `localhost:5173` без ошибок
2. ✅ Все 18 локалей рендерятся как строки таблицы
3. ✅ Каждая строка показывает: флаг (CDN), код (акцентный моноширинный), язык, страну, валюту, TLD
4. ✅ Таблица адаптивна (горизонтальный скролл на узких экранах)
5. ✅ Переключение темы работает и сохраняется (localStorage)
6. ✅ Hover-эффект на строках таблицы
7. ✅ Скелетоны отображаются при загрузке (10 строк с pulse-анимацией)
8. ✅ Сообщение об ошибке с кнопкой Retry
9. ✅ Цветовая схема в точности как в образце

---

### Мильстоун 3 — Фильтры (поиск + регионы)

**Задачи:**
1. Подключить `useFilters` хук в App
2. Debounce поиска 300ms
3. Дропдаун выбора региона (из данных `useRegions`)
4. Кнопки очистки фильтров
5. Badge с количеством активных фильтров
6. Edge cases: AbortController для отмены запросов, EmptyState

**План проверки:**
1. Поиск дебаунсится — запрос уходит через 300ms после прекращения ввода
2. Кнопка очистки возвращает полный список локалей
3. Выбор региона в дропдауне фильтрует локали
4. Комбинированные фильтры (поиск + регион) работают вместе
5. Если ничего не найдено — показывается EmptyState
6. "Clear all filters" сбрасывает всё и показывает все локали
7. Быстрый ввод отменяет предыдущие запросы (AbortController)
8. Обновление страницы сбрасывает фильтры

---

## 11. Production сборка

1. ❌ Раздавать `dist/` через FastAPI (`StaticFiles`) — не реализовано
2. ✅ Собрать Vite фронтенд в `dist/`
3. ❌ Catch-all роут для SPA — не реализовано
4. ✅ Настроить `CORS_ORIGINS` через переменную окружения

---

## 12. Зависимости

**Фронтенд (root):** react, react-dom, typescript, vite, @vitejs/plugin-react ✅

**Сервер (server/):** fastapi, uvicorn ✅

**Dev-утилиты:** concurrently ✅

**CDN:** flag-icons (внешний, подключён в index.html) ✅

Никаких других зависимостей.

---

## 13. Что НЕ входит в задачу

Аутентификация, база данных, CRUD, сортировка, i18n, E2E-тесты, библиотеки анимаций, URL-параметры, виртуализация списка.

---

## 14. Потенциальные сложности

1. ✅ **Разные стеки:** фронт на Node.js, бэкенд на Python — разработчику нужно знать обе экосистемы. Решается через единый `npm run dev` скрипт и Vite proxy.
2. ✅ **Флаги:** используются CDN `flag-icons` — гарантированно работают на всех ОС
3. ✅ **CORS в dev:** решается Vite proxy. В production — через `CORS_ORIGINS` env
4. ✅ **Устаревшие данные:** AbortController отменяет in-flight запросы при новых фильтрах

---

## 15. Статус реализации

| Компонент | Статус |
|-----------|--------|
| TypeScript интерфейсы | ✅ |
| Vite + конфигурация | ✅ |
| CSS тема (light/dark) | ✅ |
| flag-icons CDN | ✅ |
| `api.ts` (реальный API) | ✅ `USE_MOCKS = false` |
| `mockData.ts` (18 локалей) | ✅ |
| `useTheme` | ✅ |
| `useFilters` | ✅ |
| `useLocales` | ✅ |
| `useRegions` | ✅ |
| `Header` | ✅ |
| `SearchBar` | ✅ |
| `FilterBar` | ✅ |
| `LocaleTable` | ✅ |
| `LoadingSkeleton` | ✅ |
| `ErrorMessage` | ✅ |
| `EmptyState` | ✅ |
| `App` + `main.tsx` | ✅ |
| FastAPI бэкенд (Python) | ✅ |
| `server/schemas.py` (Pydantic) | ✅ |
| `server/data.py` (кэш + фильтры) | ✅ |
| `server/routes/locales.py` | ✅ |
| `server/routes/regions.py` | ✅ |
| `server/main.py` (CORS + errors) | ✅ |
| Production сборка (`dist/`) | ✅ |
| Статика через FastAPI | ❌ |
| Согласованность данных (`response_model`) | ⏳ частично |
| Фильтры (поиск + регион) | ✅ Мильстоун 3 |
