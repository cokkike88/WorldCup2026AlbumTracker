import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { CollectionModule } from './collection/collection.module';
import { ShareModule } from './share/share.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    FirebaseModule,
    AuthModule,
    CollectionModule,
    ShareModule,
  ],
})
export class AppModule {}
