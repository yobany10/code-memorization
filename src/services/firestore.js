import { db } from '../firebase';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

// Collections: decks, cards (subcollection under deck), userProgress, votes

export function decksCol() {
  return collection(db, 'decks');
}

export function deckDoc(deckId) {
  return doc(db, 'decks', deckId);
}

export function cardsCol(deckId) {
  return collection(db, 'decks', deckId, 'cards');
}

export function cardDoc(deckId, cardId) {
  return doc(db, 'decks', deckId, 'cards', cardId);
}

export function userProgressDoc(userId, cardId) {
  return doc(db, 'userProgress', `${userId}_${cardId}`);
}

export function voteDoc(userId, deckId) {
  return doc(db, 'votes', `${userId}_${deckId}`);
}

export async function createDeck(data) {
  const payload = { votes: 0, public: false, createdAt: serverTimestamp(), ...data };
  const ref = await addDoc(decksCol(), payload);
  return ref.id;
}

export async function updateDeck(deckId, data) {
  await updateDoc(deckDoc(deckId), data);
}

export async function getDeck(deckId) {
  const snap = await getDoc(deckDoc(deckId));
  return snap.exists() ? { id: deckId, ...snap.data() } : null;
}

export async function listPublicDecks({ category, tag } = {}) {
  const q = query(decksCol(), where('public', '==', true));
  // Sort in the client to avoid requiring a composite index for the public explore page.
  const out = [];
  const snap = await getDocs(q);
  snap.forEach((d) => out.push({ id: d.id, ...d.data() }));
  return out
    .filter((d) => (category ? d.category === category : true) && (tag ? (d.tags || []).includes(tag) : true))
    .sort((left, right) => (right.votes || 0) - (left.votes || 0));
}

export async function listUserDecks(userId) {
  if (!userId) return [];
  const q = query(decksCol(), where('ownerId', '==', userId));
  const out = [];
  const snap = await getDocs(q);
  snap.forEach((d) => out.push({ id: d.id, ...d.data() }));
  return out;
}

export async function addCard(deckId, data) {
  const ref = await addDoc(cardsCol(deckId), { createdAt: serverTimestamp(), ...data });
  return ref.id;
}

export async function updateCard(deckId, cardId, data) {
  await updateDoc(cardDoc(deckId, cardId), data);
}

export async function listCards(deckId) {
  const q = query(cardsCol(deckId));
  const out = [];
  const snap = await getDocs(q);
  snap.forEach((d) => out.push({ id: d.id, ...d.data() }));
  return out;
}

export async function saveUserProgress(userId, cardId, data) {
  await setDoc(userProgressDoc(userId, cardId), { userId, cardId, ...data }, { merge: true });
}

export async function getUserProgress(userId, cardId) {
  const snap = await getDoc(userProgressDoc(userId, cardId));
  return snap.exists() ? snap.data() : null;
}

export async function upvoteDeck(userId, deckId) {
  // naive: set vote doc; client increments deck votes (for demo; in prod use transaction)
  await setDoc(voteDoc(userId, deckId), { userId, deckId, createdAt: serverTimestamp() });
  const d = await getDoc(deckDoc(deckId));
  if (d.exists()) {
    const { votes = 0 } = d.data();
    await updateDoc(deckDoc(deckId), { votes: votes + 1 });
  }
}

export async function deleteDeck(deckId) {
  await deleteDoc(deckDoc(deckId));
}

// List due cards for a user (simple client-side filter)
export async function listDueCards(userId, deckId) {
  if (!userId) return [];
  const upCol = collection(db, 'userProgress');
  const q = query(upCol, where('userId', '==', userId));
  const progress = [];
  const ps = await getDocs(q);
  ps.forEach((d) => progress.push(d.data()));
  const due = progress.filter((p) => p.dueAt && new Date(p.dueAt) <= new Date());
  // If deckId provided, restrict by cards under that deck
  let dueCardIds = due.map((p) => p.cardId);
  if (deckId) {
    const cards = await listCards(deckId);
    const deckCardIds = new Set(cards.map((c) => c.id));
    dueCardIds = dueCardIds.filter((id) => deckCardIds.has(id));
  }
  // Fetch card docs (naive: if deckId provided fetch only that deck cards else skip joining and return IDs)
  if (!deckId) return dueCardIds;
  const cards = await listCards(deckId);
  return cards.filter((c) => dueCardIds.includes(c.id));
}

export async function deleteCard(deckId, cardId) {
  await deleteDoc(cardDoc(deckId, cardId));
}