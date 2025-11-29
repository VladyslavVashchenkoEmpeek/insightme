import { Controller, Get, Post, Logger } from '@nestjs/common';
import { InstagramService } from './instagram.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { EncryptionService } from '../config/encryption.service';
import { ConfigService } from '@nestjs/config';

@Controller('instagram')
export class InstagramController {
  private readonly logger = new Logger(InstagramController.name);

  constructor(
    private readonly instagramService: InstagramService,
    private readonly encryptionService: EncryptionService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * GET /instagram/user-info
   * Fetch and return current Instagram user info
   */
  @Get('user-info')
  async getUserInfo() {
    try {
      const userInfo = await this.instagramService.fetchUserInfo();
      return {
        success: true,
        data: userInfo,
      };
    } catch (error: unknown) {
      this.logger.error('Error getting user info:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * POST /instagram/sync
   * Sync Instagram posts to database
   */
  @Post('sync')
  async syncPosts() {
    try {
      // For POC, we'll use a single user with hardcoded email
      // In production, this would come from JWT auth
      const pocEmail = 'poc@insightme.app';

      // Get or create POC user
      let user = await this.userRepository.findOne({
        where: { email: pocEmail },
      });

      if (!user) {
        // Fetch Instagram user info
        const igUserInfo = await this.instagramService.fetchUserInfo();

        // Create new user
        user = this.userRepository.create({
          email: pocEmail,
          instagram_user_id: igUserInfo.id,
          instagram_username: igUserInfo.username,
          follower_count: igUserInfo.followers_count || 0,
          access_token_encrypted: this.encryptionService.encrypt(
            this.configService.get<string>('INSTAGRAM_ACCESS_TOKEN') || '',
          ),
        });

        await this.userRepository.save(user);
        this.logger.log(`Created new user: ${pocEmail}`);
      } else {
        // Update follower count
        const igUserInfo = await this.instagramService.fetchUserInfo();
        user.follower_count = igUserInfo.followers_count || 0;
        await this.userRepository.save(user);
      }

      // Sync posts
      const syncedPosts = await this.instagramService.syncPostsToDatabase(user);

      return {
        success: true,
        message: `Successfully synced ${syncedPosts.length} posts`,
        data: {
          postsCount: syncedPosts.length,
          user: {
            username: user.instagram_username,
            followers: user.follower_count,
          },
        },
      };
    } catch (error: unknown) {
      this.logger.error('Error syncing posts:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: errorMessage,
      };
    }
  }
}
