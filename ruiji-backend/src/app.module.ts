import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { NetworkModule } from './network/network.module';
import { MailingModule } from './mailing/mailing.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PortalModule } from './portal/portal.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get('MONGO_URI') || 'mongodb://localhost:27017/nestjs',
        retryAttempts: 5,
        retryDelay: 5000,
      }),
    }),
    AuthModule,
    NetworkModule,
    MailingModule,
    NotificationsModule,
    PortalModule,
  ],
})
export class AppModule {}
