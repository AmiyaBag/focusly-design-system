# Focusly Design System

Интерактивная веб-документация дизайн-системы, выполненная по предоставленным SVG-экспортам из Figma: `colors.svg`, `typography.svg`, `Icons.svg`, `Button.svg`.

Веб-версия включает страницы цветов, типографики, сетки и отступов, иконок и компонентов. Встроены интерактивные примеры кнопок, чипсов, бейджей, Radio, Checkbox, Toggle, Input, TextArea, Select, Dropdown, MultiSelect, Drag & Drop, Uploader и Number Stepper. Отдельная страница показывает пример интерфейса продукта.

> Это самостоятельно написанная HTML/CSS/JavaScript-демонстрация по референсам, а не автоматический экспорт интерактивных Figma-компонентов с их внутренними свойствами. Векторные исходники хранятся в `assets/`; иконки в работающем демо реализованы как собственный согласованный набор SVG-глифов. Загрузка файлов демонстрационная: файл остаётся на устройстве, отправки на сервер нет.

## Как посмотреть локально

Откройте `index.html` в современном браузере. Никаких зависимостей, npm и сборки не требуется.

Альтернатива через терминал (из папки проекта):

```bash
python -m http.server 8000
```

Затем откройте `http://localhost:8000/`.

## Публикация через GitHub Pages

Подробная инструкция: **[GITHUB-PAGES.md](./GITHUB-PAGES.md)**.

Коротко: загрузите **содержимое папки** в корень публичного репозитория GitHub → откройте Settings → Pages → Source: Deploy from a branch → Branch: main → Folder: /(root) → Save.

Адрес будет вида `https://ВАШ-НИК.github.io/focusly-design-system/`, если репозиторий называется `focusly-design-system`.

## Структура

```text
Focusly_Design_System/
├── index.html           # Стартовая HTML-страница
├── styles.css           # Стили и визуальные токены
├── app.js               # Компоненты, навигация, интерактивность
├── tokens.json          # Цвета, типографика, размеры
├── GITHUB-PAGES.md      # Пошаговая публикация
├── README.md
├── .nojekyll             # Не запускать Jekyll при публикации Pages
└── assets/
    ├── favicon.svg
    ├── colors.svg
    ├── typography.svg
    ├── Icons.svg
    ├── Button.svg
    ├── preview-overview.png
    ├── preview-buttons.png
    ├── preview-colors.png
    └── preview-mobile.png
```

## Где менять дизайн

- Цвета: CSS-переменные в начале `styles.css`, а также объекты `palettes` и `semantic` в `app.js`; зеркальные данные — в `tokens.json`.
- Текст и разделы: `app.js`, объекты `sections` и функции `render...`.
- Типографика: Google Fonts Inter в `index.html`, правила размеров в `styles.css` и `app.js`.
- Иконки: объект `paths` в `app.js`.
- Исходные SVG: папка `assets/`.

## Ограничения

- Данные выбора в демо не сохраняются после перезагрузки.
- Выбранные файлы никуда не отправляются.
- Сайт не связан автоматически с Figma или удалённой базой данных.
- Для более точного совпадения с текущей Figma нужно переносить изменения после каждого обновления исходной дизайн-системы.
