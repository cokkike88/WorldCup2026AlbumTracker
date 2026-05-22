import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app: admin.app.App;

  onModuleInit() {
    if (!admin.apps.length) {
      const credJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
      const options: admin.AppOptions = {
        projectId: process.env.FIREBASE_PROJECT_ID || 'paniniworldcup26-c10d4',
      };
      if (credJson) {
        options.credential = admin.credential.cert(JSON.parse(credJson));
      }
      this.app = admin.initializeApp(options);
    } else {
      this.app = admin.apps[0]!;
    }
  }

  get auth(): admin.auth.Auth {
    return this.app.auth();
  }

  get firestore(): admin.firestore.Firestore {
    return this.app.firestore();
  }

  async verifyToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    return this.auth.verifyIdToken(idToken);
  }
}
