# Как выложить Focusly Design System на GitHub Pages

**Весь сайт готов для статического хостинга.** Ничего компилировать и устанавливать не нужно.

## Вариант А — прямо через сайт GitHub (самый простой)

1. Зайдите на https://github.com и авторизуйтесь.
2. В правом верхнем углу нажмите **+ → New repository**.
3. Repository name: `focusly-design-system`. Для бесплатного GitHub Pages установите **Public**. Нажмите **Create repository**.
4. **Распакуйте** архив `Focusly_Design_System_GitHub_Pages.zip` на свой компьютер.
5. В репозитории нажмите **uploading an existing file** (для нового пустого репозитория) или **Add file → Upload files**.
6. Перетащите в окно загрузки **всё содержимое папки** `Focusly_Design_System`: `index.html`, `styles.css`, `app.js`, `tokens.json`, `README.md`, `GITHUB-PAGES.md`, `.nojekyll` и папку `assets` с файлами внутри.
7. Нажмите **Commit changes**. Убедитесь, что `index.html` лежит **сразу в корне репозитория**: `focusly-design-system/index.html`, а не `focusly-design-system/Focusly_Design_System/index.html`.
8. Откройте **Settings → Pages**.
9. В **Build and deployment** установите **Source: Deploy from a branch**. Выберите **Branch: main**, **Folder: /(root)** и нажмите **Save**.
10. После завершения публикации откройте **Settings → Pages → Visit site**. Адрес проекта должен быть вида `https://ВАШ-НИК.github.io/focusly-design-system/`.

Если в `main` нет `index.html` в корне, GitHub Pages не найдёт стартовую страницу.

**Примечание по скрытым файлам:** `.nojekyll` — это необязательный пустой файл. Если его неудобно загрузить через браузер, сайт должен работать и без него, потому что всё содержимое статическое. Не нужно загружать сам ZIP вместо файлов сайта.

## Вариант Б — командной строкой Git

Создайте пустой публичный репозиторий `focusly-design-system` на GitHub. Затем откройте терминал **внутри** распакованной папки `Focusly_Design_System`:

```bash
git init
git add .
git commit -m "Publish Focusly design system"
git branch -M main
git remote add origin https://github.com/ВАШ-НИК/focusly-design-system.git
git push -u origin main
```

Замените `ВАШ-НИК` на точное имя аккаунта. Git может попросить авторизоваться через учётные данные или Git Credential Manager. После `push` настройте **Settings → Pages → Deploy from a branch → main → /(root) → Save**.

## Проверка после публикации

- Работает переход из меню в `Colors`, `Typography`, `Icons` и `Buttons`.
- В Buttons меняется текст, размер, стиль и иконка.
- В Chips кликом выбирается тег, а крестик удаляет тег.
- В Dropdown раскрываются пункты, а MultiSelect обновляет счётчик.
- В Number Stepper кнопки `+` и `−` меняют число.
- Сайт нормально выглядит на мобильном экране.

Справка GitHub:
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
