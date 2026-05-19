import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class CollectionService {
  constructor(private readonly firebase: FirebaseService) {}

  private get db() {
    return this.firebase.firestore;
  }

  async getCollection(userId: string) {
    const doc = await this.db.collection('collections').doc(userId).get();
    if (!doc.exists) {
      return { stickers: {}, displayName: '', updatedAt: null };
    }
    return doc.data();
  }

  async updateCollection(
    userId: string,
    stickers: Record<string, number>,
    displayName: string,
  ) {
    await this.db
      .collection('collections')
      .doc(userId)
      .set(
        { stickers, displayName, updatedAt: new Date().toISOString() },
        { merge: true },
      );
    return { success: true };
  }

  async updateSticker(
    userId: string,
    stickerId: string,
    count: number,
    displayName: string,
  ) {
    const ref = this.db.collection('collections').doc(userId);
    await ref.set(
      {
        [`stickers.${stickerId}`]: count,
        displayName,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
    return { success: true };
  }
}
