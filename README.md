# Sokin — focus space

**Live:** https://sokin-swart.vercel.app

A free, beautiful focus space — an alternative to LifeAt and Flocus. Works without an account (everything is stored in your browser); sign in with Google to sync across devices. Interface in **O'zbekcha · Русский · English**.

- **Pomodoro timer:** focus, short and long breaks; 25/5, 50/10, 90/20 presets; auto-start; bell, soft or gong alarm; browser notifications; time shown in the tab title.
- **Tasks:** planned sessions per task, an active task that collects finished sessions, double-click to edit, undo.
- **31 ambient sounds:** 25 real recordings (rain, thunder, rain on a window or tent, campfire, waves, river, waterfall, wind, birds, crickets, café, library, train, airplane, keyboard, typewriter, clock, fan, wind chimes, singing bowl, vinyl, cat purring) plus brown/pink/white noise and theta/alpha/delta binaural beats synthesised live, and ready-made mixes.
- **Music:** paste a Spotify, Yandex Music or YouTube link (or an `<iframe>` embed code), or connect an account: your YouTube playlists (Google sign-in, read-only), Spotify playlists (PKCE; the Spotify app is in Development Mode, so up to 5 allow-listed users), and Yandex Music via signing in on Yandex so the embed plays full tracks.
- **Backgrounds:** a library of 50+ real video backgrounds like LifeAt (rain, cafés, forests, mountains & aurora, water, cities & trains, cozy rooms, space, lofi) with search and favourites and an optional video-sound slider; any YouTube link; 9 animated canvas scenes; or your own image or video.
- **Account & sync:** Google sign-in (Firebase Auth); tasks, notes, music, background, sounds, stats and settings sync through Cloud Firestore (`users/{uid}`, readable only by the owner). First sign-in on a device merges local and cloud data.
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
js/config.js          public Firebase / Google / Spotify client config
js/library.js         video background library + sound catalogue (SokinLib)
js/i18n.js            translations (uz / ru / en)
js/scenes.js          canvas scenes (SokinScenes)
js/audio.js           ambient sound engine: recordings, noise, binaural, alarm (SokinAudio)
js/music.js           Spotify / Yandex / YouTube link parser (SokinMusic)
js/spotify.js         Spotify PKCE sign-in + playlists (SokinSpotify)
js/app.js             timer, tasks, panels, stats, settings, sync
js/cloud.js           Firebase Auth + Firestore (ES module, optional)
sounds/               ambient recordings (mp3)
sw.js, manifest.webmanifest, icons/   PWA
```

To add a scene, add `{ id, name, paint, init?, anim?, front? }` to `scenes` in `js/scenes.js`, then add `scene.<id>` to all three languages in `js/i18n.js`. To add a language, copy the `D.en` block, translate it and add it to `LANGS`.

### Credits

Ambient recordings come from [Moodist](https://github.com/remvze/moodist) (MIT); the audio files themselves are licensed by their authors under **CC0** or the **Pixabay Content License**, as listed in Moodist's sound credits. Background videos are embedded from YouTube and belong to their creators.

---

## O'zbekcha

Sokin — LifeAt va Flocus'ga tekin va chiroyli muqobil. Hisobsiz ham ishlaydi; Google orqali kirsangiz hamma qurilmangizda sinxronlanadi. Unda Pomodoro taymer, vazifalar, 31 ta ovoz (haqiqiy yozuvlar), 50+ haqiqiy video fon, Spotify / Yandex Musiqa / YouTube, animatsion sahnalar, statistika va eslatmalar bor. Tilni o'ng yuqoridagi tugma yoki `L` tugmasi bilan almashtirasiz.

## Русский

Sokin — бесплатная и красивая альтернатива LifeAt и Flocus. Работает без аккаунта; войдите через Google, чтобы синхронизировать устройства. В нём есть Pomodoro-таймер, задачи, 31 звук (настоящие записи), 50+ видеофонов, Spotify / Яндекс Музыка / YouTube, анимированные сцены, статистика и заметки. Язык переключается кнопкой в правом верхнем углу или клавишей `L`.
