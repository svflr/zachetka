# Зачётка — перенос эталона 07.12.2026

Единая оболочка Ionic Vue / Capacitor для iOS и Android. Экран приложения открывает полный автономный HTML-эталон из `src/reference/etalon.html` внутри WebView; исходные JS/CSS вынесены также в `src/reference/app.js` и `src/reference/app.css`, каталог — в `src/reference/catalog.json`, интерфейсные тексты — в `src/data/interface-content.json`. Старая Vue-реализация сохранена в `src/_legacy/` и не подключается.

## Запуск на Mac

```bash
cd ~/Downloads/zachetka
npm install
npm run build
npx cap sync
```

### iPhone

```bash
npx cap open ios
```

В Xcode выберите устройство и нажмите Run.

### Android

```bash
npx cap open android
```

В Android Studio выберите Pixel 8 и нажмите Run.

## Офлайн-файл

```bash
npm run build:offline
```

Результат сборки Vite: `dist-offline/Zachetka-offline.html`. В дополнение к нему предоставлен самостоятельный `Zachetka-offline.html`, являющийся точной копией эталона.

## Важное архитектурное примечание

Чтобы перенести все тексты, CSS, сценарии и поведение эталона без потери деталей, текущая версия использует эталонный HTML/JavaScript во вложенном WebView. Это сохраняет единый контейнер Ionic/Capacitor и один интерфейс для двух платформ, но логика эталона пока не переписана в Vue/TypeScript, а состояние хранится механизмом `localStorage` эталона, не Capacitor Preferences. Поэтому это точный перенос интерфейса и поведения эталона, но не завершённая внутренняя миграция на Vue/TypeScript.

Папка `src/_legacy/` содержит прежние Vue-страницы и старые наборы вопросов, не подключённые к активному роутеру.
