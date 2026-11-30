/* Sokin — optional account layer: Google sign-in (Firebase Auth) and per-user sync (Cloud Firestore).
   Loaded as an ES module after the app; if it fails to load (offline, blocked), Sokin keeps working locally. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  reauthenticateWithPopup, signOut, onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const YT_SCOPE = 'https://www.googleapis.com/auth/youtube.readonly';
const app = initializeApp(window.SOKIN_CONFIG.firebase);
const auth = getAuth(app);
const db = getFirestore(app);
let user = null, unsub = null;
const listeners = new Set();
const ref = () => doc(db, 'users', user.uid);

const api = {
  get user() { return user; },
  onUser(fn) { listeners.add(fn); },
  async signIn() {
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    try { await signInWithPopup(auth, p); }
    catch (e) {
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return signInWithRedirect(auth, p);
      throw e;
    }
  },
  signOut() { api.unwatch(); return signOut(auth); },
  // Asks Google for read-only YouTube access and returns a short-lived OAuth access token.
  async youtubeToken() {
    const p = new GoogleAuthProvider();
    p.addScope(YT_SCOPE);
    const r = user ? await reauthenticateWithPopup(user, p) : await signInWithPopup(auth, p);
    const c = GoogleAuthProvider.credentialFromResult(r);
    return c && c.accessToken;
  },
  async load() { const s = await getDoc(ref()); return s.exists() ? s.data() : null; },
  save(data) { return setDoc(ref(), data); },
  watch(fn) {
    api.unwatch();
    unsub = onSnapshot(ref(), (s) => { if (!s.metadata.hasPendingWrites && s.exists()) fn(s.data()); }, () => {});
  },
  unwatch() { if (unsub) { unsub(); unsub = null; } }
};

onAuthStateChanged(auth, (u) => { user = u; if (!u) api.unwatch(); listeners.forEach((fn) => fn(u)); });
getRedirectResult(auth).catch(() => {});
window.SokinCloud = api;
window.dispatchEvent(new CustomEvent('sokin:cloud'));
