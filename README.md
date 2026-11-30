# Sokin — focus space

**Live:** https://sokin-swart.vercel.app

A free, beautiful focus space — an alternative to LifeAt and Flocus. No account, no server, no subscription: everything is stored in your browser. Interface in **O'zbekcha · Русский · English**.

- **Pomodoro timer:** focus, short and long breaks; 25/5, 50/10, 90/20 presets; auto-start; bell, soft or gong alarm; browser notifications; time shown in the tab title.
- **Tasks:** planned sessions per task, an active task that collects finished sessions, double-click to edit, undo.
- **9 ambient sounds:** rain, thunder, wind, waves, campfire, birds, stream, brown and white noise, plus ready-made mixes. Synthesised live with the Web Audio API, so there are no audio files and they work offline.
- **Music:** paste a Spotify, Yandex Music or YouTube link (or an `<iframe>` embed code), save favourite playlists, and the player keeps playing while panels are closed.
- **Backgrounds:** 9 animated canvas scenes, YouTube video backgrounds like LifeAt, or your own image or video, with dim and blur controls.
- **Stats:** today, week, streak, total focus time, a 14-day chart, a 6-month focus calendar and a daily goal.
- **Also:** notes, zen mode, full screen, auto-hiding UI, 7 accent colours, JSON export and import, and installation as a PWA that opens offline.

### Keyboard

`Space` start/pause · `R` reset · `N` next mode · `T` tasks · `S` sounds · `M` music · `B` scenes · `G` stats · `E` notes · `,` settings · `F` full screen · `Z` zen · `L` language · `Esc` close

### Run locally

There is no build step. Serve the folder over **http(s)**; YouTube embeds do not work from `file://`.

```bash
python3 -m http.server 5173   # or: npx serve .
```

### Project structure

```
index.html            markup + SVG icon sprite
css/style.css         glass UI, responsive layout
js/i18n.js            translations (uz / ru / en)
js/scenes.js          canvas scenes (SokinScenes)
js/audio.js           ambient sound synthesis + alarm (SokinAudio)
js/music.js           Spotify / Yandex / YouTube link parser (SokinMusic)
js/app.js             timer, tasks, panels, stats, settings
sw.js, manifest.webmanifest, icons/   PWA
```

To add a scene, add `{ id, name, paint, init?, anim?, front? }` to `scenes` in `js/scenes.js`, then add `scene.<id>` to all three languages in `js/i18n.js`. To add a language, copy the `D.en` block, translate it and add it to `LANGS`.

---

## O'zbekcha

Sokin — LifeAt va Flocus'ga tekin va chiroyli muqobil. Hisob, server yoki obuna kerak emas, hamma ma'lumot brauzeringizda saqlanadi. Unda Pomodoro taymer, vazifalar, 9 ta ambient ovoz, Spotify / Yandex Musiqa / YouTube, animatsion sahnalar, statistika va eslatmalar bor. Tilni o'ng yuqoridagi tugma yoki `L` tugmasi bilan almashtirasiz.

## Русский

Sokin — бесплатная и красивая альтернатива LifeAt и Flocus. Без аккаунта, сервера и подписки: все данные хранятся в браузере. В нём есть Pomodoro-таймер, задачи, 9 фоновых звуков, Spotify / Яндекс Музыка / YouTube, анимированные сцены, статистика и заметки. Язык переключается кнопкой в правом верхнем углу или клавишей `L`.
