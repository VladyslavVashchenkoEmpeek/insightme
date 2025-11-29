import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstagramService } from './instagram.service';
import { InstagramController } from './instagram.controller';
import { User } from '../users/user.entity';
import { Post } from '../posts/post.entity';
import { MetricSnapshot } from '../metrics/metric-snapshot.entity';
import { EncryptionService } from '../config/encryption.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Post, MetricSnapshot])],
  controllers: [InstagramController],
  providers: [InstagramService, EncryptionService],
  exports: [InstagramService],
})
export class InstagramModule {}
