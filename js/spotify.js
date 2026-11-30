/* Sokin — Spotify account connection (Authorization Code + PKCE, no backend).
   Spotify Development Mode apps only work for accounts on the app's allow-list (max 5). */
(function (g) {
  'use strict';
  const CID = (g.SOKIN_CONFIG && g.SOKIN_CONFIG.spotifyClientId) || '';
  const KEY = 'sokin:spotify';
  const SCOPES = 'playlist-read-private playlist-read-collaborative user-library-read';
  const redirect = () => location.origin + location.pathname;
  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const write = (v) => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} };

  async function login() {
    const verifier = rand(48), state = rand(16);
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    sessionStorage.setItem('sokin:sp_v', verifier); sessionStorage.setItem('sokin:sp_s', state);
    const q = new URLSearchParams({ client_id: CID, response_type: 'code', redirect_uri: redirect(), code_challenge_method: 'S256', code_challenge: challenge, scope: SCOPES, state });
    location.assign('https://accounts.spotify.com/authorize?' + q);
  }
  async function tokenRequest(body) {
    const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || 'token');
    const prev = read() || {};
    const t = { access: j.access_token, refresh: j.refresh_token || prev.refresh, exp: Date.now() + (j.expires_in || 3600) * 1000 };
    write(t); return t.access;
  }
  // Call once on boot: finishes the redirect from Spotify if this page load is one.
  async function handleRedirect() {
    const q = new URLSearchParams(location.search);
    if (!q.has('code') && !q.has('error')) return null;
    const state = q.get('state'), ok = state && state === sessionStorage.getItem('sokin:sp_s');
    history.replaceState(null, '', location.pathname + location.hash);
    if (!ok) return null;
    if (q.get('error')) return 'denied';
    await tokenRequest({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: redirect(), client_id: CID, code_verifier: sessionStorage.getItem('sokin:sp_v') });
    sessionStorage.removeItem('sokin:sp_v'); sessionStorage.removeItem('sokin:sp_s');
    return 'ok';
  }
  async function token() {
    const t = read(); if (!t) return null;
    if (t.exp > Date.now() + 60000) return t.access;
    if (!t.refresh) { write(null); return null; }
    try { return await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh, client_id: CID }); } catch (e) { write(null); return null; }
  }
  async function api(path) {
    const tk = await token(); if (!tk) throw new Error('auth');
    const r = await fetch('https://api.spotify.com/v1' + path, { headers: { Authorization: 'Bearer ' + tk } });
    if (r.status === 401) { write(null); throw new Error('auth'); }
    if (r.status === 403) throw new Error('forbidden');
    if (!r.ok) throw new Error('http' + r.status);
    return r.json();
  }
  async function playlists() {
    const j = await api('/me/playlists?limit=50');
    return (j.items || []).filter(Boolean).map((p) => ({ id: p.id, name: p.name, count: p.tracks ? p.tracks.total : (p.items ? p.items.total : null), img: p.images && p.images[0] ? p.images[p.images.length - 1].url : '' }));
  }
  g.SokinSpotify = {
    configured: !!CID,
    get connected() { return !!read(); },
    login, handleRedirect, playlists, me: () => api('/me'),
    logout() { write(null); }
  };
})(window);
