import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios, { AxiosResponse } from 'axios';
import { Post } from '../posts/post.entity';
import { MetricSnapshot } from '../metrics/metric-snapshot.entity';
import { User } from '../users/user.entity';
import {
  InstagramUserInfoResponse,
  InstagramMediaResponse,
  InstagramInsightsResponse,
  InstagramPost,
  InstagramInsight,
  isAxiosError,
} from './instagram.types';

@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);
  private readonly baseUrl = 'https://graph.instagram.com';
  private readonly accessToken: string;

  constructor(
    private configService: ConfigService,
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
    @InjectRepository(MetricSnapshot)
    private metricRepository: Repository<MetricSnapshot>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {
    this.accessToken =
      this.configService.get<string>('INSTAGRAM_ACCESS_TOKEN') || '';
  }

  /**
   * Fetch user's Instagram account info
   */
  async fetchUserInfo(): Promise<InstagramUserInfoResponse> {
    try {
      const response: AxiosResponse<InstagramUserInfoResponse> =
        await axios.get(`${this.baseUrl}/me`, {
          params: {
            fields: 'id,username,followers_count',
            access_token: this.accessToken,
          },
        });

      this.logger.log(`Fetched user info: @${response.data.username}`);
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        this.logger.error(
          'Error fetching user info:',
          error.response?.data || error.message,
        );
      } else {
        this.logger.error('Error fetching user info:', error);
      }
      throw error;
    }
  }

  /**
   * Fetch all posts from user's Instagram account
   */
  async fetchPosts(): Promise<InstagramPost[]> {
    try {
      const response: AxiosResponse<InstagramMediaResponse> = await axios.get(
        `${this.baseUrl}/me/media`,
        {
          params: {
            fields:
              'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count',
            access_token: this.accessToken,
            limit: 100,
          },
        },
      );

      this.logger.log(
        `Fetched ${response.data.data.length} posts from Instagram`,
      );
      return response.data.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        this.logger.error(
          'Error fetching posts:',
          error.response?.data || error.message,
        );
      } else {
        this.logger.error('Error fetching posts:', error);
      }
      throw error;
    }
  }

  /**
   * Fetch insights (views, saves, shares) for a specific post
   */
  async fetchPostInsights(
    postId: string,
    mediaType: string,
  ): Promise<InstagramInsight[]> {
    try {
      // Different metrics available for different media types
      let metrics = 'engagement,impressions,reach,saved';

      if (mediaType === 'VIDEO' || mediaType === 'REEL') {
        metrics += ',video_views';
      }

      const response: AxiosResponse<InstagramInsightsResponse> =
        await axios.get(`${this.baseUrl}/${postId}/insights`, {
          params: {
            metric: metrics,
            access_token: this.accessToken,
          },
        });

      return response.data.data;
    } catch (error: unknown) {
      // Insights might not be available for all posts (e.g., too old)
      if (isAxiosError(error)) {
        this.logger.warn(
          `Could not fetch insights for post ${postId}:`,
          error.response?.data?.error?.message || error.message,
        );
      } else {
        this.logger.warn(
          `Could not fetch insights for post ${postId}:`,
          error,
        );
      }
      return [];
    }
  }

  /**
   * Sync all posts from Instagram to database
   */
  async syncPostsToDatabase(user: User) {
    this.logger.log('Starting Instagram sync...');

    const instagramPosts = await this.fetchPosts();
    const syncedPosts: Array<{ post: Post; snapshot: MetricSnapshot }> = [];

    for (const igPost of instagramPosts) {
      // Check if post already exists
      let post = await this.postRepository.findOne({
        where: { instagram_post_id: igPost.id },
        relations: ['snapshots'],
      });

      if (!post) {
        // Create new post
        post = this.postRepository.create({
          user,
          instagram_post_id: igPost.id,
          caption: igPost.caption || '',
          media_type: igPost.media_type,
          media_url: igPost.media_url || igPost.thumbnail_url,
          permalink: igPost.permalink,
          thumbnail_url: igPost.thumbnail_url,
          posted_at: new Date(igPost.timestamp),
        });

        await this.postRepository.save(post);
        this.logger.log(`Created new post: ${igPost.id}`);
      }

      // Fetch insights
      const insights = await this.fetchPostInsights(
        igPost.id,
        igPost.media_type,
      );

      // Parse insights
      const metricsData = {
        likes_count: igPost.like_count || 0,
        comments_count: igPost.comments_count || 0,
        views_count: 0,
        shares_count: 0,
        saves_count: 0,
      };

      insights.forEach((insight: InstagramInsight) => {
        const value = insight.values?.[0]?.value || 0;
        if (insight.name === 'video_views') {
          metricsData.views_count = value;
        } else if (insight.name === 'saved') {
          metricsData.saves_count = value;
        } else if (insight.name === 'reach') {
          // Can use reach as proxy for views on images
          if (
            igPost.media_type === 'IMAGE' ||
            igPost.media_type === 'CAROUSEL_ALBUM'
          ) {
            metricsData.views_count = value;
          }
        }
      });

      // Calculate engagement rate
      const followerCount = user.follower_count || 1;
      const totalEngagement =
        metricsData.likes_count +
        metricsData.comments_count +
        metricsData.saves_count;
      const engagementRate = (totalEngagement / followerCount) * 100;

      // Create snapshot
      const snapshot = this.metricRepository.create({
        post,
        ...metricsData,
        engagement_rate: parseFloat(engagementRate.toFixed(2)),
      });

      await this.metricRepository.save(snapshot);

      syncedPosts.push({ post, snapshot });
    }

    this.logger.log(`Sync completed: ${syncedPosts.length} posts synced`);
    return syncedPosts;
  }
}
