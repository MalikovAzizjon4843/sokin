/* Sokin — translations (uz / ru / en). Keys ending in "Html" contain trusted markup. */
(function (g) {
  'use strict';
  const D = {};

  D.uz = {
    'app.title': 'Sokin — fokus makon',
    'btn.lang': 'Til', 'btn.zen': 'Zen rejim (Z)', 'btn.full': "To'liq ekran (F)", 'btn.settings': 'Sozlamalar',
    'mode.focus': 'Fokus', 'mode.short': 'Qisqa tanaffus', 'mode.long': 'Uzoq tanaffus', 'mode.aria': 'Taymer rejimi',
    'timer.start': 'Boshlash', 'timer.pause': 'Pauza', 'timer.resume': 'Davom etish', 'timer.reset': 'Qayta boshlash (R)', 'timer.skip': 'Keyingi rejim (N)',
    'cur.none': 'Vazifa tanlang', 'cur.now': 'Hozir: {t}',
    'day.text': 'Bugun {m} / {g} soat',
    'panel.tasks': 'Vazifalar', 'panel.sounds': 'Ovozlar', 'panel.music': 'Musiqa', 'panel.scenes': 'Sahnalar', 'panel.stats': 'Statistika', 'panel.notes': 'Eslatma', 'panel.settings': 'Sozlamalar',
    'dock.aria': 'Panellar', 'zen.exit': 'Zen rejimdan chiqish', 'close': 'Yopish', 'player.min': "Yig'ish", 'player.close': 'Pleyerni yopish', 'player.default': 'Musiqa',
    'cancel': 'Bekor qilish', 'yes': 'Ha', 'undo': 'Qaytarish',
    'greet.night': 'Xayrli tun', 'greet.morning': 'Xayrli tong', 'greet.day': 'Xayrli kun', 'greet.evening': 'Xayrli kech', 'greet.addName': "{g} — ismingizni qo'shing", 'greet.name': '{g}, {n}',
    'u.h': 'soat', 'u.m': 'daq', 'u.hs': 's', 'u.ms': 'd',
    'n.sessions': '{n} seans', 'n.days': '{n} kun', 'n.words': "{n} so'z",
    't.reset': 'Taymer qayta boshlandi', 't.sessionDone': 'Seans tugadi — tanaffus vaqti', 't.breakDone': 'Tanaffus tugadi',
    'notif.focusT': 'Fokus seansi tugadi', 'notif.focusB': 'Dam olish vaqti. Barakalla!', 'notif.breakT': 'Tanaffus tugadi', 'notif.breakB': 'Yana fokusga qaytamiz.',
    't.fsDenied': "To'liq ekran ruxsat etilmadi", 't.taskDone': 'Barakalla! Vazifa bajarildi', 't.noDone': "Bajarilgan vazifa yo'q", 't.cleared': '{n} ta vazifa tozalandi',
    't.taskDeleted': "Vazifa o'chirildi", 't.mixOn': '{n} — yoqildi', 't.alreadySaved': 'Bu allaqachon saqlangan', 't.saved': 'Saqlandi', 't.deleted': "O'chirildi",
    't.bgChanged': "Fon o'zgardi", 't.onlyMedia': 'Faqat rasm yoki video', 't.fileFail': "Faylni saqlab bo'lmadi", 't.imgFail': 'Rasm yuklanmadi — havolani tekshiring',
    't.copied': 'Nusxalandi', 't.pressCopy': 'Ctrl+C bosing', 't.notesCleared': 'Tozalandi', 't.preset': 'Taymer: {f} / {s} daqiqa',
    't.notifNo': "Brauzer bildirishnomani qo'llamaydi", 't.notifOn': 'Bildirishnomalar yoqildi', 't.notifDenied': 'Ruxsat berilmadi',
    't.exported': 'Eksport qilindi', 't.badFile': "Fayl noto'g'ri", 't.soundsResume': 'Ovozlar keyingi bosishda davom etadi', 't.lang': "Til: O'zbekcha",
    'c.importT': 'Import qilinsinmi?', 'c.importX': "Joriy ma'lumotlar fayldagilar bilan almashtiriladi.", 'c.importB': 'Import',
    'c.wipeT': "Hammasi o'chirilsinmi?", 'c.wipeX': "Vazifalar, statistika, eslatmalar va sozlamalar butunlay o'chadi. Buni qaytarib bo'lmaydi.", 'c.wipeB': "O'chirish",
    'seed.1': 'Kunning eng muhim vazifasini shu yerga yozing', 'seed.2': "Xabarlar va pochtani ko'rib chiqish", 'seed.3': "Yangi mavzuni o'rganish",
    'tasks.new': 'Yangi vazifa…', 'tasks.add': "Qo'shish", 'tasks.est': 'Rejadagi seanslar:', 'tasks.dec': 'Kamaytirish', 'tasks.inc': "Ko'paytirish",
    'tasks.clear': 'Bajarilganlarni tozalash', 'tasks.hintHtml': "Nishon tugmasi vazifani <b>faol</b> qiladi — tugagan fokus seanslari unga yoziladi. Matnni o'zgartirish uchun ikki marta bosing.",
    'tasks.count': '{a} ta qoldi · {b} ta bajarildi', 'tasks.meta': '{s}/{e} seans', 'tasks.active': 'faol', 'tasks.check': 'Bajarildi', 'tasks.uncheck': 'Bajarilmagan deb belgilash',
    'tasks.editTip': 'Tahrirlash uchun ikki marta bosing', 'tasks.activate': 'Faol qilish', 'tasks.delete': "O'chirish", 'tasks.empty': "Hozircha vazifa yo'q. Birinchisini yozing — kichik bo'lsa ham.",
    'snd.master': 'Umumiy ovoz', 'snd.mixes': 'Tayyor aralashmalar', 'snd.allOff': "Hammasini o'chirish", 'snd.title': 'Ovozlar', 'snd.vol': '{n} balandligi',
    'snd.hint': "Ovozlar brauzerning o'zida real vaqtda sintez qilinadi — fayl yuklanmaydi, internetsiz ham ishlaydi. Musiqa bilan birga aralashtirish mumkin.",
    'mix.0': "Yomg'irli kecha", 'mix.1': "Dengiz bo'yi", 'mix.2': 'Gulxan yonida', 'mix.3': "Bahor o'rmoni", 'mix.4': 'Chuqur fokus',
    'sound.rain': "Yomg'ir", 'sound.thunder': 'Momaqaldiroq', 'sound.wind': 'Shamol', 'sound.waves': "To'lqin", 'sound.fire': 'Gulxan', 'sound.birds': 'Qushlar', 'sound.stream': 'Soy', 'sound.brown': 'Jigarrang shovqin', 'sound.white': 'Oq shovqin',
    'prov.spotify': 'Spotify', 'prov.yandex': 'Yandex Musiqa', 'prov.youtube': 'YouTube',
    'mus.link': 'Havola yoki embed kod', 'mus.ph': 'https://open.spotify.com/playlist/…', 'mus.play': 'Ijro', 'mus.aria': 'Musiqa havolasi',
    'mus.hintHtml': "Qo'shiq, albom, pleylist yoki video havolasini qo'ying. Yandex'dagi <b>Поделиться → HTML-код</b> va YouTube'dagi <b>Ulashish → Joylash</b> kodlari ham qabul qilinadi.",
    'mus.now': 'Hozir ijro etilmoqda', 'mus.name': 'Nomi', 'mus.save': 'Saqlash', 'mus.saved': 'Saqlanganlar', 'mus.savedEmpty': "Sevimli pleylistlaringizni saqlab qo'ying — bir bosishda ochiladi.", 'mus.presets': 'Tayyor tanlovlar',
    'mus.footHtml': "<b>Spotify</b> va <b>Yandex</b>da to'liq ijro uchun shu brauzerda akkauntingizga kirgan bo'lishingiz kerak bo'lishi mumkin; aks holda qisqa parchalar chiqadi. <b>YouTube</b> jonli efirlari ham ishlaydi. Pleyer panel yopilsa ham ijroni davom ettiradi.",
    'kind.track': "Qo'shiq", 'kind.album': 'Albom', 'kind.playlist': 'Pleylist', 'kind.artist': 'Ijrochi', 'kind.episode': 'Epizod', 'kind.show': 'Podkast', 'kind.video': 'Video',
    'err.empty': 'Havola kiriting.', 'err.notUrl': "Bu havola emas. Spotify, Yandex Musiqa yoki YouTube havolasini qo'ying.", 'err.spotifyType': "Spotify havolasida qo'shiq, albom yoki pleylist bo'lishi kerak.",
    'err.spotifyShort': "Qisqa spotify.link havolalari ishlamaydi — Spotify'da «Ulashish → Havolani nusxalash» orqali to'liq havola oling.", 'err.ytBad': "YouTube havolasi noto'g'ri.",
    'err.ytNone': 'YouTube havolasida video yoki pleylist topilmadi.', 'err.yandexUnknown': "Bu Yandex havolasini tanib bo'lmadi. Yandex Musiqa'da «Поделиться → HTML-код» ni bosib, kodni shu yerga qo'ying.",
    'err.unsupported': "Faqat Spotify, Yandex Musiqa va YouTube qo'llab-quvvatlanadi.", 'err.ytVideo': 'YouTube video havolasi kerak (pleylist emas).', 'err.imgUrl': 'http(s) bilan boshlanadigan rasm havolasi kerak.',
    'bg.anim': 'Animatsion', 'bg.yt': 'YouTube video', 'bg.own': "O'zimniki", 'bg.look': "Ko'rinish", 'bg.dim': "Fon qorong'iligi", 'bg.blur': 'Xiralashtirish', 'bg.animate': 'Sahna animatsiyasi',
    'bg.sceneHint': 'Sahnalar kod bilan chiziladi — tez yuklanadi va internetsiz ishlaydi.', 'bg.set': "Qo'yish", 'bg.ytAria': 'YouTube havolasi',
    'bg.ytHintHtml': "LifeAt'dagi kabi: YouTube'da <b>4K ambience</b>, <b>rainy window</b>, <b>cozy room</b>, <b>Tokyo night walk</b> deb qidiring va havolani shu yerga qo'ying. Video ovozsiz, takrorlanib ijro etiladi.",
    'bg.quick': 'Tez tanlov', 'bg.live': 'YouTube · jonli efir', 'bg.yt0': "Lofi Girl — o'qiyotgan qiz", 'bg.yt1': 'Lofi Girl — synthwave',
    'bg.drop': 'Rasm yoki video yuklang (bosing yoki tashlang)', 'bg.current': 'Joriy: {f}', 'bg.remove': 'Olib tashlash', 'bg.fileHint': "Fayl faqat shu brauzerda saqlanadi. Flocus'da bu Plus funksiyasi — bu yerda tekin.",
    'bg.imgUrl': 'Yoki rasm havolasi', 'bg.imgAria': 'Rasm havolasi',
    'scene.rain': "Yomg'irli shahar", 'scene.stars': 'Yulduzli tun', 'scene.snow': "Qorli tog'", 'scene.sunset': 'Shafaq', 'scene.aurora': "Shimol yog'dusi", 'scene.forest': "Tungi o'rmon", 'scene.ocean': 'Oydin dengiz', 'scene.haze': 'Lofi tuman', 'scene.minimal': 'Minimal',
    'st.today': 'Bugungi fokus', 'st.week': 'Shu hafta', 'st.streak': 'Uzluksiz seriya', 'st.sessions': "To'liq seanslar", 'st.total': 'Jami fokus vaqti', 'st.tasks': 'Bajarilgan vazifalar',
    'st.last14': "So'nggi 14 kun", 'st.heat': 'Fokus kalendari — 6 oy', 'st.range': '{d} — bugun', 'st.less': 'Kam', 'st.more': "Ko'p", 'st.summary': 'Xulosalar',
    'st.goalDays': 'Kunlik maqsad bajarilgan kunlar', 'st.avg': "Faol kunlarda o'rtacha", 'st.best': 'Eng yaxshi kun', 'st.empty': "Birinchi fokus seansingizni tugating — statistika shu yerda paydo bo'ladi.",
    'st.hint': "Hamma statistika tekin va faqat shu brauzerda saqlanadi. 1 daqiqadan uzoq to'xtatilgan seanslar ham hisoblanadi.",
    'notes.ph': "G'oyalar, eslatmalar, keyinroq qilinadigan ishlar…", 'notes.auto': 'avtomatik saqlanadi', 'notes.copy': 'Nusxalash', 'notes.clear': 'Tozalash',
    'set.you': 'Siz', 'set.name': 'Ismingiz', 'set.lang': 'Til', 'set.timer': 'Taymer (daqiqa)', 'set.focus': 'Fokus', 'set.short': 'Qisqa tanaffus', 'set.long': 'Uzoq tanaffus',
    'set.every': 'Uzoq tanaffus har necha seansda', 'set.goal': 'Kunlik maqsad (soat)', 'set.autoBreak': 'Tanaffusni avtomatik boshlash', 'set.autoFocus': 'Fokusni avtomatik boshlash',
    'set.signal': 'Signal', 'set.bell': "Qo'ng'iroq", 'set.soft': 'Yumshoq', 'set.gong': 'Gong', 'set.none': 'Ovozsiz', 'set.test': 'Sinash', 'set.volume': 'Balandlik', 'set.signalAria': 'Signal turi',
    'set.notif': 'Brauzer bildirishnomasi', 'set.look': "Ko'rinish", 'set.color': 'Rang {c}', 'set.h24': '24 soatlik format', 'set.quote': "Kun iqtibosini ko'rsatish", 'set.autoHide': 'Taymer ketayotganda interfeysni yashirish',
    'set.data': "Ma'lumotlar", 'set.export': 'Eksport (JSON)', 'set.import': 'Import', 'set.wipe': "Hammasini o'chirish",
    'set.dataHint': "Hamma narsa faqat shu brauzerda saqlanadi — hisob, server va obuna yo'q. Boshqa qurilmaga o'tkazish uchun eksport/import qiling.",
    'set.keys': 'Klaviatura', 'set.foot': "Sokin · LifeAt va Flocus'ga tekin muqobil",
    'k.space': 'Boshlash / pauza', 'k.r': 'Qayta boshlash', 'k.n': 'Keyingi rejim', 'k.l': "Tilni almashtirish", 'k.esc': 'Panelni yopish',
    'q.authors': ['Alisher Navoiy', 'Xalq maqoli', 'Aristotel', 'Konfutsiy', 'Seneka', 'Sokin'],
    'q.list': [
      ["Oz-oz o'rganib dono bo'lur, qatra-qatra yig'ilib daryo bo'lur.", 0], ["Bugungi ishni ertaga qo'yma.", 1], ['Mehnatning tagi — rohat.', 1],
      ["Tomchi-tomchi ko'l bo'lar.", 1], ['Ilm olish — igna bilan quduq qazish.', 1], ['Sabr tagi — sariq oltin.', 1], ['Yaxshi boshlangan ish — yarim bitgan ish.', 2],
      ["Qanchalik sekin yurishing muhim emas, faqat to'xtama.", 3], ["Biz kechiktirib yurganimizda, hayot o'tib ketadi.", 4], ['Bitta vazifa, bitta taymer. Qolgani kutib turadi.', 5],
      ["Mukammal bo'lishi shart emas — boshlangan bo'lsin.", 5], ['Telefon uzoqda, taymer yoqilgan. Boshladik.', 5], ['Diqqating — eng qimmat boyliging. Bugun uni nimaga sarflaysan?', 5]
    ],
    'wd': ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'],
    'mo': ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
  };

  D.ru = {
    'app.title': 'Sokin — пространство для фокуса',
    'btn.lang': 'Язык', 'btn.zen': 'Дзен-режим (Z)', 'btn.full': 'Полный экран (F)', 'btn.settings': 'Настройки',
    'mode.focus': 'Фокус', 'mode.short': 'Короткий перерыв', 'mode.long': 'Длинный перерыв', 'mode.aria': 'Режим таймера',
    'timer.start': 'Старт', 'timer.pause': 'Пауза', 'timer.resume': 'Продолжить', 'timer.reset': 'Сбросить (R)', 'timer.skip': 'Следующий режим (N)',
    'cur.none': 'Выберите задачу', 'cur.now': 'Сейчас: {t}',
    'day.text': 'Сегодня {m} / {g} ч',
    'panel.tasks': 'Задачи', 'panel.sounds': 'Звуки', 'panel.music': 'Музыка', 'panel.scenes': 'Сцены', 'panel.stats': 'Статистика', 'panel.notes': 'Заметки', 'panel.settings': 'Настройки',
    'dock.aria': 'Панели', 'zen.exit': 'Выйти из дзен-режима', 'close': 'Закрыть', 'player.min': 'Свернуть', 'player.close': 'Закрыть плеер', 'player.default': 'Музыка',
    'cancel': 'Отмена', 'yes': 'Да', 'undo': 'Отменить',
    'greet.night': 'Доброй ночи', 'greet.morning': 'Доброе утро', 'greet.day': 'Добрый день', 'greet.evening': 'Добрый вечер', 'greet.addName': '{g} — добавьте своё имя', 'greet.name': '{g}, {n}',
    'u.h': 'ч', 'u.m': 'мин', 'u.hs': 'ч', 'u.ms': 'м',
    'n.sessions': ['{n} сеанс', '{n} сеанса', '{n} сеансов'], 'n.days': ['{n} день', '{n} дня', '{n} дней'], 'n.words': ['{n} слово', '{n} слова', '{n} слов'],
    't.reset': 'Таймер сброшен', 't.sessionDone': 'Сеанс завершён — время отдохнуть', 't.breakDone': 'Перерыв окончен',
    'notif.focusT': 'Сеанс фокуса завершён', 'notif.focusB': 'Время отдохнуть. Отличная работа!', 'notif.breakT': 'Перерыв окончен', 'notif.breakB': 'Возвращаемся к фокусу.',
    't.fsDenied': 'Полный экран недоступен', 't.taskDone': 'Отлично! Задача выполнена', 't.noDone': 'Нет выполненных задач', 't.cleared': 'Удалено задач: {n}',
    't.taskDeleted': 'Задача удалена', 't.mixOn': '{n} — включено', 't.alreadySaved': 'Уже сохранено', 't.saved': 'Сохранено', 't.deleted': 'Удалено',
    't.bgChanged': 'Фон изменён', 't.onlyMedia': 'Только изображение или видео', 't.fileFail': 'Не удалось сохранить файл', 't.imgFail': 'Изображение не загрузилось — проверьте ссылку',
    't.copied': 'Скопировано', 't.pressCopy': 'Нажмите Ctrl+C', 't.notesCleared': 'Очищено', 't.preset': 'Таймер: {f} / {s} мин',
    't.notifNo': 'Браузер не поддерживает уведомления', 't.notifOn': 'Уведомления включены', 't.notifDenied': 'Разрешение не получено',
    't.exported': 'Экспортировано', 't.badFile': 'Неверный файл', 't.soundsResume': 'Звуки продолжатся после следующего нажатия', 't.lang': 'Язык: русский',
    'c.importT': 'Импортировать?', 'c.importX': 'Текущие данные будут заменены данными из файла.', 'c.importB': 'Импорт',
    'c.wipeT': 'Удалить всё?', 'c.wipeX': 'Задачи, статистика, заметки и настройки будут удалены безвозвратно.', 'c.wipeB': 'Удалить',
    'seed.1': 'Запишите здесь главную задачу дня', 'seed.2': 'Разобрать почту и сообщения', 'seed.3': 'Изучить новую тему',
    'tasks.new': 'Новая задача…', 'tasks.add': 'Добавить', 'tasks.est': 'Запланировано сеансов:', 'tasks.dec': 'Меньше', 'tasks.inc': 'Больше',
    'tasks.clear': 'Убрать выполненные', 'tasks.hintHtml': 'Кнопка-мишень делает задачу <b>активной</b> — завершённые сеансы фокуса записываются на неё. Дважды нажмите на текст, чтобы изменить.',
    'tasks.count': 'Осталось: {a} · выполнено: {b}', 'tasks.meta': '{s}/{e} сеанс.', 'tasks.active': 'активна', 'tasks.check': 'Выполнено', 'tasks.uncheck': 'Отметить как невыполненную',
    'tasks.editTip': 'Дважды нажмите, чтобы изменить', 'tasks.activate': 'Сделать активной', 'tasks.delete': 'Удалить', 'tasks.empty': 'Задач пока нет. Запишите первую — пусть даже маленькую.',
    'snd.master': 'Общая громкость', 'snd.mixes': 'Готовые миксы', 'snd.allOff': 'Выключить всё', 'snd.title': 'Звуки', 'snd.vol': 'Громкость: {n}',
    'snd.hint': 'Звуки синтезируются прямо в браузере в реальном времени — без загрузки файлов, работают и без интернета. Можно смешивать с музыкой.',
    'mix.0': 'Дождливая ночь', 'mix.1': 'У моря', 'mix.2': 'У костра', 'mix.3': 'Весенний лес', 'mix.4': 'Глубокий фокус',
    'sound.rain': 'Дождь', 'sound.thunder': 'Гром', 'sound.wind': 'Ветер', 'sound.waves': 'Волны', 'sound.fire': 'Костёр', 'sound.birds': 'Птицы', 'sound.stream': 'Ручей', 'sound.brown': 'Коричневый шум', 'sound.white': 'Белый шум',
    'prov.spotify': 'Spotify', 'prov.yandex': 'Яндекс Музыка', 'prov.youtube': 'YouTube',
    'mus.link': 'Ссылка или код для вставки', 'mus.ph': 'https://open.spotify.com/playlist/…', 'mus.play': 'Играть', 'mus.aria': 'Ссылка на музыку',
    'mus.hintHtml': 'Вставьте ссылку на трек, альбом, плейлист или видео. Также подходит код из <b>Поделиться → HTML-код</b> в Яндекс Музыке и <b>Поделиться → Встроить</b> на YouTube.',
    'mus.now': 'Сейчас играет', 'mus.name': 'Название', 'mus.save': 'Сохранить', 'mus.saved': 'Сохранённые', 'mus.savedEmpty': 'Сохраняйте любимые плейлисты — они откроются в одно нажатие.', 'mus.presets': 'Подборки',
    'mus.footHtml': 'Для полного прослушивания в <b>Spotify</b> и <b>Яндекс Музыке</b> может понадобиться войти в аккаунт в этом браузере; иначе играют короткие фрагменты. Прямые эфиры <b>YouTube</b> тоже работают. Плеер продолжает играть, даже если панель закрыта.',
    'kind.track': 'Трек', 'kind.album': 'Альбом', 'kind.playlist': 'Плейлист', 'kind.artist': 'Исполнитель', 'kind.episode': 'Эпизод', 'kind.show': 'Подкаст', 'kind.video': 'Видео',
    'err.empty': 'Вставьте ссылку.', 'err.notUrl': 'Это не ссылка. Вставьте ссылку на Spotify, Яндекс Музыку или YouTube.', 'err.spotifyType': 'Ссылка Spotify должна вести на трек, альбом или плейлист.',
    'err.spotifyShort': 'Короткие ссылки spotify.link не работают — возьмите полную ссылку через «Поделиться → Скопировать ссылку».', 'err.ytBad': 'Неверная ссылка YouTube.',
    'err.ytNone': 'В ссылке YouTube не найдено видео или плейлиста.', 'err.yandexUnknown': 'Не удалось распознать ссылку Яндекса. Нажмите «Поделиться → HTML-код» в Яндекс Музыке и вставьте код сюда.',
    'err.unsupported': 'Поддерживаются только Spotify, Яндекс Музыка и YouTube.', 'err.ytVideo': 'Нужна ссылка на видео YouTube (не плейлист).', 'err.imgUrl': 'Нужна ссылка на изображение, начинающаяся с http(s).',
    'bg.anim': 'Анимация', 'bg.yt': 'Видео YouTube', 'bg.own': 'Своё', 'bg.look': 'Вид', 'bg.dim': 'Затемнение фона', 'bg.blur': 'Размытие', 'bg.animate': 'Анимация сцены',
    'bg.sceneHint': 'Сцены рисуются кодом — быстро загружаются и работают без интернета.', 'bg.set': 'Применить', 'bg.ytAria': 'Ссылка YouTube',
    'bg.ytHintHtml': 'Как в LifeAt: найдите на YouTube <b>4K ambience</b>, <b>rainy window</b>, <b>cozy room</b>, <b>Tokyo night walk</b> и вставьте ссылку сюда. Видео играет без звука по кругу.',
    'bg.quick': 'Быстрый выбор', 'bg.live': 'YouTube · прямой эфир', 'bg.yt0': 'Lofi Girl — девушка за учёбой', 'bg.yt1': 'Lofi Girl — synthwave',
    'bg.drop': 'Загрузите фото или видео (нажмите или перетащите)', 'bg.current': 'Текущий: {f}', 'bg.remove': 'Убрать', 'bg.fileHint': 'Файл хранится только в этом браузере. В Flocus это функция Plus — здесь бесплатно.',
    'bg.imgUrl': 'Или ссылка на изображение', 'bg.imgAria': 'Ссылка на изображение',
    'scene.rain': 'Дождливый город', 'scene.stars': 'Звёздная ночь', 'scene.snow': 'Снежные горы', 'scene.sunset': 'Закат', 'scene.aurora': 'Северное сияние', 'scene.forest': 'Ночной лес', 'scene.ocean': 'Лунное море', 'scene.haze': 'Lofi-дымка', 'scene.minimal': 'Минимализм',
    'st.today': 'Фокус сегодня', 'st.week': 'Эта неделя', 'st.streak': 'Серия дней', 'st.sessions': 'Полных сеансов', 'st.total': 'Всего фокуса', 'st.tasks': 'Выполнено задач',
    'st.last14': 'Последние 14 дней', 'st.heat': 'Календарь фокуса — 6 месяцев', 'st.range': '{d} — сегодня', 'st.less': 'Меньше', 'st.more': 'Больше', 'st.summary': 'Итоги',
    'st.goalDays': 'Дней с выполненной целью', 'st.avg': 'В среднем за активный день', 'st.best': 'Лучший день', 'st.empty': 'Завершите первый сеанс фокуса — здесь появится статистика.',
    'st.hint': 'Вся статистика бесплатна и хранится только в этом браузере. Остановленные сеансы длиннее 1 минуты тоже учитываются.',
    'notes.ph': 'Идеи, заметки, дела на потом…', 'notes.auto': 'сохраняется автоматически', 'notes.copy': 'Копировать', 'notes.clear': 'Очистить',
    'set.you': 'Вы', 'set.name': 'Ваше имя', 'set.lang': 'Язык', 'set.timer': 'Таймер (минуты)', 'set.focus': 'Фокус', 'set.short': 'Короткий перерыв', 'set.long': 'Длинный перерыв',
    'set.every': 'Длинный перерыв каждые N сеансов', 'set.goal': 'Цель на день (часы)', 'set.autoBreak': 'Автостарт перерыва', 'set.autoFocus': 'Автостарт фокуса',
    'set.signal': 'Сигнал', 'set.bell': 'Колокольчик', 'set.soft': 'Мягкий', 'set.gong': 'Гонг', 'set.none': 'Без звука', 'set.test': 'Проверить', 'set.volume': 'Громкость', 'set.signalAria': 'Тип сигнала',
    'set.notif': 'Уведомления браузера', 'set.look': 'Внешний вид', 'set.color': 'Цвет {c}', 'set.h24': '24-часовой формат', 'set.quote': 'Показывать цитату дня', 'set.autoHide': 'Скрывать интерфейс во время таймера',
    'set.data': 'Данные', 'set.export': 'Экспорт (JSON)', 'set.import': 'Импорт', 'set.wipe': 'Удалить всё',
    'set.dataHint': 'Всё хранится только в этом браузере — без аккаунта, сервера и подписки. Для переноса на другое устройство используйте экспорт/импорт.',
    'set.keys': 'Горячие клавиши', 'set.foot': 'Sokin · бесплатная альтернатива LifeAt и Flocus',
    'k.space': 'Старт / пауза', 'k.r': 'Сбросить', 'k.n': 'Следующий режим', 'k.l': 'Сменить язык', 'k.esc': 'Закрыть панель',
    'q.authors': ['Алишер Навои', 'Узбекская пословица', 'Аристотель', 'Конфуций', 'Сенека', 'Sokin'],
    'q.list': [
      ['Понемногу учась, станешь мудрецом; капля за каплей собирается река.', 0], ['Не откладывай на завтра то, что можно сделать сегодня.', 1], ['За трудом приходит отдых.', 1],
      ['Капля за каплей — и вот уже озеро.', 1], ['Учиться — что иголкой колодец копать.', 1], ['Терпение — чистое золото.', 1], ['Хорошее начало — половина дела.', 2],
      ['Неважно, как медленно ты идёшь, — главное, не останавливаться.', 3], ['Пока мы откладываем, жизнь проходит мимо.', 4], ['Одна задача, один таймер. Остальное подождёт.', 5],
      ['Не обязательно идеально — главное, начать.', 5], ['Телефон подальше, таймер запущен. Поехали.', 5], ['Внимание — твой самый ценный ресурс. На что ты потратишь его сегодня?', 5]
    ]
  };

  D.en = {
    'app.title': 'Sokin — a calm focus space',
    'btn.lang': 'Language', 'btn.zen': 'Zen mode (Z)', 'btn.full': 'Full screen (F)', 'btn.settings': 'Settings',
    'mode.focus': 'Focus', 'mode.short': 'Short break', 'mode.long': 'Long break', 'mode.aria': 'Timer mode',
    'timer.start': 'Start', 'timer.pause': 'Pause', 'timer.resume': 'Resume', 'timer.reset': 'Reset (R)', 'timer.skip': 'Next mode (N)',
    'cur.none': 'Pick a task', 'cur.now': 'Now: {t}',
    'day.text': 'Today {m} / {g} h',
    'panel.tasks': 'Tasks', 'panel.sounds': 'Sounds', 'panel.music': 'Music', 'panel.scenes': 'Scenes', 'panel.stats': 'Stats', 'panel.notes': 'Notes', 'panel.settings': 'Settings',
    'dock.aria': 'Panels', 'zen.exit': 'Exit zen mode', 'close': 'Close', 'player.min': 'Collapse', 'player.close': 'Close player', 'player.default': 'Music',
    'cancel': 'Cancel', 'yes': 'Yes', 'undo': 'Undo',
    'greet.night': 'Good night', 'greet.morning': 'Good morning', 'greet.day': 'Good afternoon', 'greet.evening': 'Good evening', 'greet.addName': '{g} — add your name', 'greet.name': '{g}, {n}',
    'u.h': 'h', 'u.m': 'min', 'u.hs': 'h', 'u.ms': 'm',
    'n.sessions': ['{n} session', '{n} sessions'], 'n.days': ['{n} day', '{n} days'], 'n.words': ['{n} word', '{n} words'],
    't.reset': 'Timer reset', 't.sessionDone': 'Session done — time for a break', 't.breakDone': 'Break is over',
    'notif.focusT': 'Focus session complete', 'notif.focusB': 'Time to rest. Nice work!', 'notif.breakT': 'Break is over', 'notif.breakB': 'Back to focus.',
    't.fsDenied': 'Full screen is not available', 't.taskDone': 'Nice! Task done', 't.noDone': 'No completed tasks', 't.cleared': 'Cleared {n} tasks',
    't.taskDeleted': 'Task deleted', 't.mixOn': '{n} — on', 't.alreadySaved': 'Already saved', 't.saved': 'Saved', 't.deleted': 'Deleted',
    't.bgChanged': 'Background changed', 't.onlyMedia': 'Images or videos only', 't.fileFail': 'Could not save the file', 't.imgFail': 'Image failed to load — check the link',
    't.copied': 'Copied', 't.pressCopy': 'Press Ctrl+C', 't.notesCleared': 'Cleared', 't.preset': 'Timer: {f} / {s} min',
    't.notifNo': "This browser doesn't support notifications", 't.notifOn': 'Notifications on', 't.notifDenied': 'Permission not granted',
    't.exported': 'Exported', 't.badFile': 'Invalid file', 't.soundsResume': 'Sounds will resume on your next click', 't.lang': 'Language: English',
    'c.importT': 'Import this file?', 'c.importX': 'Your current data will be replaced with the data from the file.', 'c.importB': 'Import',
    'c.wipeT': 'Delete everything?', 'c.wipeX': 'Tasks, stats, notes and settings will be permanently deleted. This cannot be undone.', 'c.wipeB': 'Delete',
    'seed.1': "Write today's most important task here", 'seed.2': 'Go through email and messages', 'seed.3': 'Learn a new topic',
    'tasks.new': 'New task…', 'tasks.add': 'Add', 'tasks.est': 'Planned sessions:', 'tasks.dec': 'Fewer', 'tasks.inc': 'More',
    'tasks.clear': 'Clear completed', 'tasks.hintHtml': 'The target button makes a task <b>active</b> — finished focus sessions are counted toward it. Double-click the text to edit.',
    'tasks.count': '{a} left · {b} done', 'tasks.meta': '{s}/{e} sessions', 'tasks.active': 'active', 'tasks.check': 'Mark done', 'tasks.uncheck': 'Mark as not done',
    'tasks.editTip': 'Double-click to edit', 'tasks.activate': 'Make active', 'tasks.delete': 'Delete', 'tasks.empty': 'No tasks yet. Write the first one — even a small one.',
    'snd.master': 'Master volume', 'snd.mixes': 'Ready-made mixes', 'snd.allOff': 'Turn all off', 'snd.title': 'Sounds', 'snd.vol': '{n} volume',
    'snd.hint': 'Sounds are synthesised live in your browser — nothing is downloaded and they work offline. Mix them with music if you like.',
    'mix.0': 'Rainy night', 'mix.1': 'By the sea', 'mix.2': 'By the campfire', 'mix.3': 'Spring forest', 'mix.4': 'Deep focus',
    'sound.rain': 'Rain', 'sound.thunder': 'Thunder', 'sound.wind': 'Wind', 'sound.waves': 'Waves', 'sound.fire': 'Campfire', 'sound.birds': 'Birds', 'sound.stream': 'Stream', 'sound.brown': 'Brown noise', 'sound.white': 'White noise',
    'prov.spotify': 'Spotify', 'prov.yandex': 'Yandex Music', 'prov.youtube': 'YouTube',
    'mus.link': 'Link or embed code', 'mus.ph': 'https://open.spotify.com/playlist/…', 'mus.play': 'Play', 'mus.aria': 'Music link',
    'mus.hintHtml': "Paste a link to a track, album, playlist or video. Embed codes from Yandex Music's <b>Share → HTML code</b> and YouTube's <b>Share → Embed</b> work too.",
    'mus.now': 'Now playing', 'mus.name': 'Name', 'mus.save': 'Save', 'mus.saved': 'Saved', 'mus.savedEmpty': 'Save your favourite playlists — they open in one click.', 'mus.presets': 'Picks',
    'mus.footHtml': 'For full tracks on <b>Spotify</b> and <b>Yandex Music</b> you may need to be signed in in this browser; otherwise short previews play. <b>YouTube</b> live streams work too. The player keeps playing when the panel is closed.',
    'kind.track': 'Track', 'kind.album': 'Album', 'kind.playlist': 'Playlist', 'kind.artist': 'Artist', 'kind.episode': 'Episode', 'kind.show': 'Podcast', 'kind.video': 'Video',
    'err.empty': 'Paste a link.', 'err.notUrl': "That isn't a link. Paste a Spotify, Yandex Music or YouTube link.", 'err.spotifyType': 'A Spotify link must point to a track, album or playlist.',
    'err.spotifyShort': "Short spotify.link links don't work — get the full link via Share → Copy link.", 'err.ytBad': 'Invalid YouTube link.',
    'err.ytNone': 'No video or playlist found in that YouTube link.', 'err.yandexUnknown': "Couldn't read that Yandex link. In Yandex Music use Share → HTML code and paste the code here.",
    'err.unsupported': 'Only Spotify, Yandex Music and YouTube are supported.', 'err.ytVideo': 'A YouTube video link is needed (not a playlist).', 'err.imgUrl': 'An image link starting with http(s) is needed.',
    'bg.anim': 'Animated', 'bg.yt': 'YouTube video', 'bg.own': 'Your own', 'bg.look': 'Look', 'bg.dim': 'Background dim', 'bg.blur': 'Blur', 'bg.animate': 'Scene animation',
    'bg.sceneHint': 'Scenes are drawn with code — they load instantly and work offline.', 'bg.set': 'Set', 'bg.ytAria': 'YouTube link',
    'bg.ytHintHtml': 'Like LifeAt: search YouTube for <b>4K ambience</b>, <b>rainy window</b>, <b>cozy room</b> or <b>Tokyo night walk</b> and paste the link here. The video loops silently.',
    'bg.quick': 'Quick picks', 'bg.live': 'YouTube · live', 'bg.yt0': 'Lofi Girl — studying girl', 'bg.yt1': 'Lofi Girl — synthwave',
    'bg.drop': 'Upload an image or video (click or drop)', 'bg.current': 'Current: {f}', 'bg.remove': 'Remove', 'bg.fileHint': "The file is stored only in this browser. In Flocus this is a Plus feature — here it's free.",
    'bg.imgUrl': 'Or an image link', 'bg.imgAria': 'Image link',
    'scene.rain': 'Rainy city', 'scene.stars': 'Starry night', 'scene.snow': 'Snowy peaks', 'scene.sunset': 'Sunset', 'scene.aurora': 'Northern lights', 'scene.forest': 'Night forest', 'scene.ocean': 'Moonlit sea', 'scene.haze': 'Lofi haze', 'scene.minimal': 'Minimal',
    'st.today': 'Focus today', 'st.week': 'This week', 'st.streak': 'Streak', 'st.sessions': 'Full sessions', 'st.total': 'Total focus', 'st.tasks': 'Tasks done',
    'st.last14': 'Last 14 days', 'st.heat': 'Focus calendar — 6 months', 'st.range': '{d} — today', 'st.less': 'Less', 'st.more': 'More', 'st.summary': 'Summary',
    'st.goalDays': 'Days the goal was met', 'st.avg': 'Average per active day', 'st.best': 'Best day', 'st.empty': 'Finish your first focus session and your stats will appear here.',
    'st.hint': 'All stats are free and stored only in this browser. Stopped sessions longer than 1 minute count too.',
    'notes.ph': 'Ideas, notes, things for later…', 'notes.auto': 'saved automatically', 'notes.copy': 'Copy', 'notes.clear': 'Clear',
    'set.you': 'You', 'set.name': 'Your name', 'set.lang': 'Language', 'set.timer': 'Timer (minutes)', 'set.focus': 'Focus', 'set.short': 'Short break', 'set.long': 'Long break',
    'set.every': 'Long break every N sessions', 'set.goal': 'Daily goal (hours)', 'set.autoBreak': 'Auto-start breaks', 'set.autoFocus': 'Auto-start focus',
    'set.signal': 'Alarm', 'set.bell': 'Bell', 'set.soft': 'Soft', 'set.gong': 'Gong', 'set.none': 'Silent', 'set.test': 'Test', 'set.volume': 'Volume', 'set.signalAria': 'Alarm sound',
    'set.notif': 'Browser notifications', 'set.look': 'Appearance', 'set.color': 'Colour {c}', 'set.h24': '24-hour clock', 'set.quote': 'Show quote of the day', 'set.autoHide': 'Hide the interface while the timer runs',
    'set.data': 'Data', 'set.export': 'Export (JSON)', 'set.import': 'Import', 'set.wipe': 'Delete everything',
    'set.dataHint': 'Everything is stored only in this browser — no account, server or subscription. Use export/import to move to another device.',
    'set.keys': 'Keyboard', 'set.foot': 'Sokin · a free alternative to LifeAt and Flocus',
    'k.space': 'Start / pause', 'k.r': 'Reset', 'k.n': 'Next mode', 'k.l': 'Switch language', 'k.esc': 'Close panel',
    'q.authors': ['Alisher Navoi', 'Uzbek proverb', 'Aristotle', 'Confucius', 'Seneca', 'Sokin'],
    'q.list': [
      ['Learning bit by bit, one grows wise; drop by drop, a river gathers.', 0], ["Don't put off until tomorrow what you can do today.", 1], ['Rest is the reward of labour.', 1],
      ['Drop by drop, a lake is filled.', 1], ['Learning is like digging a well with a needle.', 1], ['Patience is pure gold.', 1], ['Well begun is half done.', 2],
      ['It does not matter how slowly you go, as long as you do not stop.', 3], ['While we postpone, life speeds by.', 4], ['One task, one timer. The rest can wait.', 5],
      ["It doesn't have to be perfect — just started.", 5], ["Phone away, timer on. Let's go.", 5], ['Your attention is your most valuable asset. What will you spend it on today?', 5]
    ]
  };

  const LANGS = [{ id: 'uz', label: "O'zbekcha", short: 'UZ' }, { id: 'ru', label: 'Русский', short: 'RU' }, { id: 'en', label: 'English', short: 'EN' }];
  let cur = 'uz';

  function detect() {
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map((l) => String(l).toLowerCase());
    for (const l of list) {
      if (l.startsWith('uz')) return 'uz';
      if (/^(ru|be|kk|ky|tg|uk)/.test(l)) return 'ru';
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }
  function plural(lang, n, forms) {
    if (!Array.isArray(forms)) return forms;
    if (lang === 'ru') { const a = Math.abs(n) % 100, b = a % 10; return forms[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2]; }
    return forms[n === 1 ? 0 : 1];
  }
  function t(key, vars) {
    let s = (D[cur] && D[cur][key] != null) ? D[cur][key] : D.uz[key];
    if (s == null) return key;
    if (Array.isArray(s) && vars && typeof vars.n === 'number') s = plural(cur, vars.n, s);
    if (typeof s !== 'string') return s;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)) : s;
  }

  g.SokinI18n = {
    LANGS, detect, t,
    get lang() { return cur; },
    set(l) { cur = D[l] ? l : 'uz'; return cur; },
    raw: (key) => (D[cur] && D[cur][key] != null ? D[cur][key] : D.uz[key])
  };
})(window);
