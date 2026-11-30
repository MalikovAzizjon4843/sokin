/* Sokin — background video library (YouTube, embeddable — checked with oEmbed) and the ambient sound catalogue. */
(function (g) {
  'use strict';
  // [youtubeId, category, name]
  const V = [
    ['YNuP7Fu7DXk', 'rain', 'Cabin window rain'], ['zog_6r6TAaA', 'rain', 'New York window rain'], ['6A-H1tni5Xg', 'rain', 'NYC rainy night'],
    ['L135ucFHGJA', 'rain', 'Cozy cabin rain'], ['G1ljr1EsmUg', 'rain', 'Castle window storm'], ['Ush9llnQTWc', 'rain', 'Rain on glass'], ['6btYTBDgCNw', 'rain', 'Rainy night loft'],
    ['uQJET1fy7To', 'cafe', 'Morning coffee shop'], ['tKjEzg6RJaA', 'cafe', 'Café by the fireplace'], ['0L38Z9hIi5s', 'cafe', 'Rainy day café'],
    ['RT-cByCurng', 'cafe', 'Warm wooden café'], ['C04fwCEkLc8', 'cafe', 'Hobbit house café'], ['MYPVQccHhAQ', 'cafe', 'Piano jazz café'],
    ['1T1vDITFWtg', 'nature', 'Forest ambience'], ['2cLQjwf4Y9g', 'nature', 'Forest birdsong'], ['CZxYAtm9Zcw', 'nature', 'Forest cabin'],
    ['9CwccVr-N2c', 'nature', 'Redwood walk'], ['ihhMLIXQ6io', 'nature', 'Green forest'],
    ['sEuhA4i1T7A', 'mountains', 'Mountain lake'], ['kmvObXDxKRA', 'mountains', 'Lake at sunset'], ['BUcNe1RSw3g', 'mountains', 'Snowy lake window'],
    ['MTc4ZuxUWiA', 'mountains', 'Northern lights, Norway'], ['KNfmjj9V_Ro', 'mountains', 'Arctic aurora'], ['kliPmAmDLo0', 'mountains', 'Lapland aurora'],
    ['sm3Xg6hgmnE', 'water', 'Tropical waterfall'], ['dRMgj3DwayQ', 'water', 'Jungle waterfall'], ['vCrDRYKctX8', 'water', 'Waterfall & birds'], ['bM47bC-2K3A', 'water', 'Hidden waterfall'],
    ['WHw7GL18T7c', 'water', 'Beach waves'], ['CZdDYBj0fQs', 'water', 'Ocean sunrise'], ['ajhuQezHonY', 'water', 'Rocky shore'], ['mPJ-di48t18', 'water', 'Sunny beach'],
    ['9H111AsEoz8', 'city', 'Rainy Shibuya'], ['p4C5IUETa-4', 'city', 'Shinjuku in the rain'], ['ZMqQ_KcEsTA', 'city', 'Tokyo night walk'], ['GWMqaabTw_U', 'city', 'Shibuya at night'],
    ['ejtOFjmHWWY', 'city', 'Train window'], ['zc69eJrMf_A', 'city', 'Japan by train'], ['9QFdFQ1nMcE', 'city', 'Countryside train'], ['6mp9Ye0jyvs', 'city', 'Night train by the sea'],
    ['TVjNYhR-MO0', 'cozy', 'Winter fireplace'], ['EEct-Gb6Dhw', 'cozy', 'Winter cabin'], ['kx9I1GFnmZE', 'cozy', 'Mountain chalet'], ['BjeoflJoplw', 'cozy', 'Fireplace & snowfall'],
    ['j3btLqaf8WE', 'cozy', 'Ancient library'], ['CFjXE9KwqEU', 'cozy', 'Edwardian library'], ['O74gv2NxqT0', 'cozy', 'Old bookstore'],
    ['wnhvanMdx4s', 'space', 'Earth from the ISS'], ['alJMoaKpV_E', 'space', 'Ambient Earth'], ['gMbBNMHGRtk', 'space', 'Aurora from space'],
    ['jfKfPfyJRdk', 'lofi', 'Lofi Girl'], ['4xDzrJKXOOY', 'lofi', 'Synthwave boy']
  ];
  const videos = V.map(([id, cat, name]) => ({ id, cat, name }));
  const videoCats = ['rain', 'cafe', 'nature', 'mountains', 'water', 'city', 'cozy', 'space', 'lofi'];

  // Recorded sounds (files in /sounds, CC0 or Pixabay Content License, via the Moodist project) and synthesised ones.
  const S = [
    ['light-rain', 'rain', 'rain', 'f'], ['heavy-rain', 'rain', 'rain', 'f'], ['thunder', 'rain', 'thunder', 'f'], ['rain-on-window', 'rain', 'window', 'f'], ['rain-on-tent', 'rain', 'tent', 'f'],
    ['campfire', 'nature', 'fire', 'f'], ['waves', 'nature', 'waves', 'f'], ['river', 'nature', 'drops', 'f'], ['waterfall', 'nature', 'drops', 'f'], ['wind', 'nature', 'wind', 'f'],
    ['wind-in-trees', 'nature', 'tree', 'f'], ['birds', 'nature', 'bird', 'f'], ['crickets', 'nature', 'moon', 'f'],
    ['cafe', 'places', 'cafe', 'f'], ['library', 'places', 'book', 'f'], ['inside-a-train', 'places', 'train', 'f'], ['airplane', 'places', 'plane', 'f'],
    ['keyboard', 'things', 'keys', 'f'], ['typewriter', 'things', 'keys', 'f'], ['clock', 'things', 'clock', 'f'], ['ceiling-fan', 'things', 'fan', 'f'],
    ['wind-chimes', 'things', 'bell', 'f'], ['singing-bowl', 'things', 'bowl', 'f'], ['vinyl-effect', 'things', 'disc', 'f'], ['cat-purring', 'things', 'cat', 'f'],
    ['brown', 'focus', 'wave', 's'], ['pink', 'focus', 'wave', 's'], ['white', 'focus', 'sound', 's'],
    ['theta', 'focus', 'brain', 's'], ['alpha', 'focus', 'brain', 's'], ['delta', 'focus', 'brain', 's']
  ];
  const sounds = S.map(([id, cat, icon, kind]) => ({ id, cat, icon, file: kind === 'f' ? `sounds/${id}.mp3` : null }));
  const soundCats = ['rain', 'nature', 'places', 'things', 'focus'];
  // old synthesised ids (v1) -> new ids
  const legacy = { rain: 'light-rain', fire: 'campfire', stream: 'river', thunder: 'thunder', wind: 'wind', waves: 'waves', birds: 'birds', brown: 'brown', white: 'white' };

  g.SokinLib = { videos, videoCats, sounds, soundCats, legacy, thumb: (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg` };
})(window);
