import type { Unsubscribe } from 'firebase/firestore';
import { doc, getDoc, setDoc, onSnapshot, deleteField } from 'firebase/firestore';
import { db } from '../config/firebase';

export interface CollectionData {
  stickers: Record<string, number>;
  displayName?: string;
  updatedAt?: string;
}

export async function getUserCollection(userId: string): Promise<CollectionData> {
  const ref = doc(db, 'collections', userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { stickers: {} };
  return snap.data() as CollectionData;
}

export async function updateStickerCount(
  userId: string,
  stickerId: string,
  count: number,
  displayName: string,
  currentStickers: Record<string, number>,
): Promise<void> {
  const ref = doc(db, 'collections', userId);
  const updated = { ...currentStickers, [stickerId]: count };
  if (count === 0) {
    delete updated[stickerId];
    await setDoc(ref, {
      stickers: { ...updated, [stickerId]: deleteField() },
      displayName,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } else {
    await setDoc(ref, {
      stickers: updated,
      displayName,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  }
}

export async function saveFullCollection(
  userId: string,
  stickers: Record<string, number>,
  displayName: string,
): Promise<void> {
  const ref = doc(db, 'collections', userId);
  await setDoc(ref, {
    stickers,
    displayName,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
}

export function subscribeToCollection(
  userId: string,
  callback: (data: CollectionData) => void,
): Unsubscribe {
  const ref = doc(db, 'collections', userId);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as CollectionData);
    } else {
      callback({ stickers: {} });
    }
  });
}
