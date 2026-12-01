// Real-time data layer. Uses Firebase Firestore when configured; otherwise an in-memory demo store
// that behaves the same way (subscribers are notified instantly).
import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, onSnapshot, addDoc, setDoc, doc } from 'firebase/firestore';
import { FIREBASE } from '../config';
import { buildSeed } from '../data/seed';

export const isLive = !!FIREBASE.projectId;
let fdb = null;
if (isLive) {
  const app = initializeApp(FIREBASE);
  fdb = initializeFirestore(app, { experimentalForceLongPolling: true });
}

const mem = isLive ? { students: [], attendance: [], marks: [], notices: [] } : buildSeed();
const subs = { students: new Set(), attendance: new Set(), marks: new Set(), notices: new Set() };
const emit = (n) => subs[n].forEach((f) => f([...mem[n]]));

export function subscribe(name, cb) {
  if (isLive) {
    return onSnapshot(collection(fdb, name), (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => console.warn(name, e.message));
  }
  subs[name].add(cb); cb([...mem[name]]);
  return () => subs[name].delete(cb);
}

export async function save(name, data, id) {
  if (isLive) {
    if (id) await setDoc(doc(fdb, name, id), data, { merge: true });
    else await addDoc(collection(fdb, name), data);
    return;
  }
  const i = id ? mem[name].findIndex((x) => x.id === id) : -1;
  if (i >= 0) mem[name][i] = { ...mem[name][i], ...data };
  else mem[name].push({ id: id || String(Date.now() + Math.random()), ...data });
  emit(name);
}

export async function seedDemo() {
  const s = buildSeed();
  for (const name of Object.keys(s)) for (const row of s[name]) { const { id, ...rest } = row; await save(name, rest, id); }
}
