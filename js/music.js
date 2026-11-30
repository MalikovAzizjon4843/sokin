/* Sokin — turn a Spotify / Yandex Music / YouTube link (or an <iframe> embed code) into an embeddable player URL.
   Returns { provider, src, height, kind } on success or { err: code } on failure; the app translates kind/err. */
(function (g) {
  'use strict';
  const TYPES = ['track', 'album', 'playlist', 'artist', 'episode', 'show'];

  function spotify(type, id) {
    type = type.toLowerCase();
    if (!TYPES.includes(type)) return { err: 'spotifyType' };
    return { provider: 'spotify', src: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`, height: type === 'track' || type === 'episode' ? 152 : 352, kind: type };
  }
  function youtube(id, list) {
    if (id && !/^[\w-]{6,20}$/.test(id)) id = null;
    if (list && !/^[\w-]{6,64}$/.test(list)) list = null;
    if (!id && !list) return null;
    const q = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' });
    if (list) q.set('list', list);
    return { provider: 'youtube', src: `https://www.youtube.com/embed/${id || 'videoseries'}?${q}`, height: 196, kind: id ? 'video' : 'playlist', ytId: id || null };
  }
  function yandex(host, path, full) {
    if (path.startsWith('/iframe')) {
      const k = (full.match(/#(track|album|playlist)\//) || [])[1] || 'playlist';
      return { provider: 'yandex', src: full, height: k === 'track' ? 180 : 450, kind: k };
    }
    let m;
    if ((m = path.match(/\/album\/(\d+)\/track\/(\d+)/))) return { provider: 'yandex', src: `https://${host}/iframe/#track/${m[2]}/${m[1]}`, height: 180, kind: 'track' };
    if ((m = path.match(/\/album\/(\d+)/))) return { provider: 'yandex', src: `https://${host}/iframe/#album/${m[1]}`, height: 450, kind: 'album' };
    if ((m = path.match(/\/users\/([^/]+)\/playlists\/(\d+)/))) return { provider: 'yandex', src: `https://${host}/iframe/#playlist/${encodeURIComponent(decodeURIComponent(m[1]))}/${m[2]}`, height: 450, kind: 'playlist' };
    if ((m = path.match(/\/track\/(\d+)/))) return { provider: 'yandex', src: `https://${host}/iframe/#track/${m[1]}`, height: 180, kind: 'track' };
    return { err: 'yandexUnknown' };
  }

  function parse(input) {
    let s = String(input || '').trim();
    if (!s) return { err: 'empty' };
    const fr = s.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
    if (fr) s = fr[1].replace(/&amp;/g, '&');
    let m = s.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)/i);
    if (m) return spotify(m[1], m[2]);
    let u;
    try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s.replace(/^\/\//, '')); } catch (e) { return { err: 'notUrl' }; }
    const host = u.hostname.toLowerCase(), h = host.replace(/^(www|m)\./, '');
    if (!h.includes('.')) return { err: 'notUrl' };
    if (h === 'open.spotify.com' || h === 'play.spotify.com') {
      m = u.pathname.match(/^(?:\/intl-[a-z-]+)?\/(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/i);
      return m ? spotify(m[1], m[2]) : { err: 'spotifyType' };
    }
    if (h === 'spotify.link') return { err: 'spotifyShort' };
    if (h === 'youtu.be') return youtube(u.pathname.slice(1).split('/')[0], u.searchParams.get('list')) || { err: 'ytBad' };
    if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) {
      let id = u.searchParams.get('v');
      m = u.pathname.match(/^\/(?:embed|live|shorts|v)\/([\w-]{6,20})/);
      if (m && m[1] !== 'videoseries') id = m[1];
      return youtube(id, u.searchParams.get('list')) || { err: 'ytNone' };
    }
    if (/^music\.yandex\.[a-z.]+$/.test(h)) return yandex(host.replace(/^(www|m)\./, ''), u.pathname, u.href);
    return { err: 'unsupported' };
  }

  function youtubeBg(input) {
    const r = parse(input);
    if (!r || r.err || r.provider !== 'youtube' || !r.ytId) return null;
    const id = r.ytId;
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`;
  }

  const api = { parse, youtubeBg };
  g.SokinMusic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
