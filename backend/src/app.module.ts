import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './users/user.entity';
import { Post } from './posts/post.entity';
import { MetricSnapshot } from './metrics/metric-snapshot.entity';
import { EncryptionService } from './config/encryption.service';
import { InstagramModule } from './instagram/instagram.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    // Configuration Module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeORM Database Configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: configService.get<number>('DATABASE_PORT'),
        username: configService.get('DATABASE_USER'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        entities: [User, Post, MetricSnapshot],
        synchronize: true, // Auto-create tables (disable in production!)
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),

    // Schedule Module for Cron Jobs
    ScheduleModule.forRoot(),

    // Feature Modules
    InstagramModule,
    PostsModule,
  ],
  controllers: [AppController],
  providers: [AppService, EncryptionService],
  exports: [EncryptionService],
})
export class AppModule {}
