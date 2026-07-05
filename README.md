# Locale Reference

Одностраничное веб-приложение для просмотра справочника локалей (18 записей).
Каждая локаль содержит: код (ISO 639 + ISO 3166), язык, страну, валюту, TLD, флаг страны, таймзону и столицу.

## Стек технологий

| Слой      | Технология                     |
|-----------|--------------------------------|
| Фронтенд  | React + TypeScript (Vite)      |
| Бэкенд    | Python + FastAPI               |
| Стили     | CSS Modules                    |
| Флаги     | CDN flag-icons                 |

## Структура проекта

```
locale-ref/
├── index.html                 # Входная точка Vite + CDN флагов
├── package.json               # npm-скрипты и зависимости фронтенда
├── vite.config.ts             # Vite конфиг + прокси на /api → localhost:3001
├── .gitignore
│
├── src/                       # Фронтенд (React)
│   ├── main.tsx               # Точка входа React
│   ├── App.tsx                # Корневой компонент
│   ├── App.module.css
│   ├── types/
│   │   └── index.ts           # TypeScript интерфейсы Locale, LocaleFilters
│   ├── utils/
│   │   ├── api.ts             # fetch-обёртка (USE_MOCKS = false — реальный API)
│   │   └── mockData.ts        # 18 локалей (запасные моки)
│   ├── hooks/
│   │   ├── useLocales.ts      # Загрузка списка локалей с AbortController
│   │   ├── useRegions.ts      # Загрузка списка регионов
│   │   ├── useFilters.ts      # Управление поиском + регионом (debounce 300ms)
│   │   └── useTheme.ts        # Тёмная/светлая тема (localStorage + prefers-color-scheme)
│   └── components/
│       ├── Header/            # Заголовок + переключатель темы
│       ├── SearchBar/         # Поиск с debounce
│       ├── FilterBar/         # Дропдаун регионов + badge активных фильтров
│       ├── LocaleTable/       # Таблица локалей (флаг, код, язык, страна, валюта, TLD)
│       └── StatusState/       # LoadingSkeleton / ErrorMessage / EmptyState
│
└── server/                    # Бэкенд (Python FastAPI)
    ├── requirements.txt       # Python-зависимости
    ├── main.py                # FastAPI app (CORS, роуты, глобальный обработчик ошибок)
    ├── schemas.py             # Pydantic-модели (Locale, LocaleFilters)
    ├── data.py                # Загрузка и кэширование данных, функции фильтрации
    ├── __init__.py
    ├── data/
    │   └── locales.json       # 18 локалей в JSON
    └── routes/
        ├── locales.py         # GET /api/locales, GET /api/locales/{code}
        ├── regions.py         # GET /api/regions
        └── __init__.py
```

## Требования

- **Node.js** 18+ и npm
- **Python** 3.12+
- **pip** (менеджер пакетов Python)

## Быстрый старт

### 1. Установка зависимостей

**Фронтенд (npm):**

```bash
npm install
```

**Бэкенд (pip):**

```bash
pip install -r server/requirements.txt
```

### 2. Запуск (development)

**Одной командой — и фронт, и бэкенд:**

```bash
npm run dev
```

Эта команда использует `concurrently` и запускает одновременно:

1. **Vite (фронтенд)** на `http://localhost:5173`
2. **FastAPI (бэкенд)** на `http://localhost:3001`

Vite автоматически проксирует все запросы к `/api/*` на бэкенд (`http://localhost:3001`), поэтому в браузере достаточно открыть `http://localhost:5173`.

### 3. Открыть в браузере

Перейдите по адресу: **[http://localhost:5173](http://localhost:5173)**

## Поэтапный запуск (по отдельности)

Если нужно запустить только одну часть:

### Только фронтенд (с моками)

```bash
npm run dev:frontend
```

> **Важно:** В `src/utils/api.ts` переменная `USE_MOCKS` должна быть `true`, иначе фронт будет пытаться соединиться с бэкендом и показывать ошибку.

### Только бэкенд

```bash
npm run dev:server
```

Запускает FastAPI на `http://localhost:3001` с флагом `--reload` (автоперезагрузка при изменении кода). Чтобы проверить, что сервер работает:

```bash
curl http://localhost:3001/api/locales
```

Должен вернуться JSON-массив из 18 локалей.

## API Endpoints

| Метод | Путь | Описание | Параметры |
|-------|------|----------|-----------|
| GET | `/api/locales` | Список локалей с фильтрацией | `?search=` (поиск по code/language/country), `?region=` (фильтр по региону) |
| GET | `/api/locales/{code}` | Одна локаль по коду | — |
| GET | `/api/regions` | Уникальные регионы (отсортированные) | — |

### Примеры запросов

**Все локали:**
```bash
curl http://localhost:3001/api/locales
```

**Поиск по тексту ("aus" найдет en-AU):**
```bash
curl "http://localhost:3001/api/locales?search=aus"
```

**Фильтр по региону (только Азия):**
```bash
curl "http://localhost:3001/api/locales?region=Asia"
```

**Комбинированный фильтр:**
```bash
curl "http://localhost:3001/api/locales?search=chi&region=Asia"
```

**Конкретная локаль:**
```bash
curl http://localhost:3001/api/locales/en-GB
```

**Несуществующая локаль (404):**
```bash
curl http://localhost:3001/api/locales/xx-XX
```

**Список регионов:**
```bash
curl http://localhost:3001/api/regions
```

### Ответы

**`GET /api/locales`:** `Locale[]` (массив объектов)

```json
[
  {
    "code": "en-AU",
    "language": "English",
    "country": "Australia",
    "currency": "AUD",
    "tld": ".au",
    "countryCode": "AU",
    "timezone": "Australia/Sydney",
    "capital": "Canberra",
    "region": "Oceania"
  },
  ...
]
```

**`GET /api/locales/{code}`:** `Locale` (объект) или `404 { "error": "Locale not found" }`

**`GET /api/regions`:** `string[]` (отсортированный массив, например `["Americas", "Asia", "Europe", "Oceania"]`)

## OpenAPI / Swagger

FastAPI автоматически генерирует OpenAPI-документацию. После запуска бэкенда:

- **Swagger UI:** [http://localhost:3001/docs](http://localhost:3001/docs)
- **ReDoc:** [http://localhost:3001/redoc](http://localhost:3001/redoc)

## Production-сборка

```bash
npm run build
```

Собирает фронтенд через `tsc -b && vite build` в папку `dist/`.

Для production нужно:
1. Раздавать статику из `dist/` через любой веб-сервер (nginx, caddy)
2. Проксировать запросы `/api/*` на FastAPI (порт 3001)
3. Настроить `CORS_ORIGINS` через переменную окружения:

```bash
# Пример для Linux/Mac
export CORS_ORIGINS="https://example.com"
python -m uvicorn server.main:app --port 3001

# Пример для Windows (cmd)
set CORS_ORIGINS=https://example.com
python -m uvicorn server.main:app --port 3001

# Пример для Windows (PowerShell)
$env:CORS_ORIGINS="https://example.com"
python -m uvicorn server.main:app --port 3001
```

## Тёмная и светлая тема

Приложение поддерживает переключение темы. Тема сохраняется в `localStorage`. Если тема не выбрана, используется системная (`prefers-color-scheme`).

## Данные

В проекте 18 локалей:

| Код    | Язык       | Страна           | Валюта | Регион    |
|--------|------------|------------------|--------|-----------|
| en-AU  | English    | Australia        | AUD    | Oceania   |
| en-GB  | English    | United Kingdom   | GBP    | Europe    |
| en-US  | English    | United States    | USD    | Americas  |
| de-DE  | German     | Germany          | EUR    | Europe    |
| fr-FR  | French     | France           | EUR    | Europe    |
| ja-JP  | Japanese   | Japan            | JPY    | Asia      |
| zh-CN  | Chinese    | China            | CNY    | Asia      |
| ko-KR  | Korean     | South Korea      | KRW    | Asia      |
| pt-BR  | Portuguese | Brazil           | BRL    | Americas  |
| es-ES  | Spanish    | Spain            | EUR    | Europe    |
| es-MX  | Spanish    | Mexico           | MXN    | Americas  |
| it-IT  | Italian    | Italy            | EUR    | Europe    |
| ru-RU  | Russian    | Russia           | RUB    | Europe    |
| ar-SA  | Arabic     | Saudi Arabia     | SAR    | Asia      |
| nl-NL  | Dutch      | Netherlands      | EUR    | Europe    |
| sv-SE  | Swedish    | Sweden           | SEK    | Europe    |
| th-TH  | Thai       | Thailand         | THB    | Asia      |
| en-IN  | English    | India            | INR    | Asia      |

## Разработка

### Фронтенд — ключевые хуки

- `useLocales(filters)` — загружает список локалей с учётом фильтров, использует `AbortController` для отмены устаревших запросов
- `useRegions()` — загружает список регионов однократно
- `useFilters()` — управляет состоянием поиска (с debounce 300ms) и выбранным регионом
- `useTheme()` — управляет тёмной/светлой темой (localStorage + `prefers-color-scheme`)

### Бэкенд — ключевые модули

- `server/data.py` — единая точка загрузки данных с `@lru_cache`, функции фильтрации и поиска
- `server/routes/locales.py` — эндпоинты `/api/locales` с типизированными ответами через `response_model`
- `server/routes/regions.py` — эндпоинт `/api/regions`
- `server/main.py` — сборка приложения, CORS из переменной окружения, глобальный обработчик ошибок

### Состояния интерфейса

| Состояние  | Компонент          | Поведение                            |
|------------|--------------------|--------------------------------------|
| Загрузка   | `<LoadingSkeleton>` | 10 строк-скелетов с CSS pulse        |
| Ошибка     | `<ErrorMessage>`    | Сообщение + кнопка "Retry"           |
| Пусто      | `<EmptyState>`      | "No locales found" + "Clear filters" |
| Успех      | Строки таблицы      | Флаг, код, язык, страна, валюта, TLD |
