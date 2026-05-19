import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class ShareService {
  constructor(private readonly firebase: FirebaseService) {}

  private get db() {
    return this.firebase.firestore;
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async createShareLink(userId: string, displayName: string) {
    const existing = await this.db
      .collection('shares')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (!existing.empty) {
      return { code: existing.docs[0].id };
    }

    const code = this.generateCode();
    await this.db.collection('shares').doc(code).set({
      userId,
      displayName,
      createdAt: new Date().toISOString(),
    });

    return { code };
  }

  async getSharedCollection(code: string) {
    const shareDoc = await this.db.collection('shares').doc(code).get();
    if (!shareDoc.exists) {
      throw new NotFoundException('Share link not found');
    }

    const shareData = shareDoc.data()!;
    const collectionDoc = await this.db
      .collection('collections')
      .doc(shareData.userId)
      .get();

    return {
      displayName: shareData.displayName,
      stickers: collectionDoc.exists
        ? collectionDoc.data()!.stickers || {}
        : {},
    };
  }

  async compareCollections(currentUserId: string, code: string) {
    const shareDoc = await this.db.collection('shares').doc(code).get();
    if (!shareDoc.exists) {
      throw new NotFoundException('Share link not found');
    }

    const shareData = shareDoc.data()!;
    const [myDoc, theirDoc] = await Promise.all([
      this.db.collection('collections').doc(currentUserId).get(),
      this.db.collection('collections').doc(shareData.userId).get(),
    ]);

    const myStickers: Record<string, number> = myDoc.exists
      ? myDoc.data()!.stickers || {}
      : {};
    const theirStickers: Record<string, number> = theirDoc.exists
      ? theirDoc.data()!.stickers || {}
      : {};

    const canGive: string[] = [];
    const canReceive: string[] = [];

    const allIds = new Set([
      ...Object.keys(myStickers),
      ...Object.keys(theirStickers),
    ]);

    for (const id of allIds) {
      const myCount = myStickers[id] || 0;
      const theirCount = theirStickers[id] || 0;

      if (myCount >= 2 && theirCount === 0) {
        canGive.push(id);
      }
      if (theirCount >= 2 && myCount === 0) {
        canReceive.push(id);
      }
    }

    return {
      friendName: shareData.displayName,
      canGive,
      canReceive,
    };
  }
}
