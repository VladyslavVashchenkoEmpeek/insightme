import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { MetricSnapshot } from '../metrics/metric-snapshot.entity';
import { User } from '../users/user.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
    @InjectRepository(MetricSnapshot)
    private metricRepository: Repository<MetricSnapshot>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * Get all posts with latest metrics
   */
  async getAllPostsWithMetrics() {
    // For POC, get the single user
    const user = await this.userRepository.findOne({
      where: { email: 'poc@insightme.app' },
    });

    if (!user) {
      return [];
    }

    const posts = await this.postRepository.find({
      where: { user: { id: user.id } },
      order: { posted_at: 'DESC' },
    });

    // Get latest snapshot for each post
    const postsWithMetrics = await Promise.all(
      posts.map(async (post) => {
        const latestSnapshot = await this.metricRepository.findOne({
          where: { post: { id: post.id } },
          order: { captured_at: 'DESC' },
        });

        return {
          id: post.id,
          instagram_post_id: post.instagram_post_id,
          caption: post.caption,
          media_type: post.media_type,
          media_url: post.media_url,
          permalink: post.permalink,
          thumbnail_url: post.thumbnail_url,
          posted_at: post.posted_at,
          metrics: latestSnapshot
            ? {
                likes: latestSnapshot.likes_count,
                comments: latestSnapshot.comments_count,
                views: latestSnapshot.views_count,
                shares: latestSnapshot.shares_count,
                saves: latestSnapshot.saves_count,
                engagement_rate: parseFloat(latestSnapshot.engagement_rate.toString()),
                captured_at: latestSnapshot.captured_at,
              }
            : null,
        };
      }),
    );

    return postsWithMetrics;
  }

  /**
   * Calculate overall statistics
   */
  async getOverallStats() {
    const user = await this.userRepository.findOne({
      where: { email: 'poc@insightme.app' },
    });

    if (!user) {
      return null;
    }

    const posts = await this.getAllPostsWithMetrics();

    const totalPosts = posts.length;
    const totalLikes = posts.reduce((sum, p) => sum + (p.metrics?.likes || 0), 0);
    const totalComments = posts.reduce((sum, p) => sum + (p.metrics?.comments || 0), 0);
    const totalViews = posts.reduce((sum, p) => sum + (p.metrics?.views || 0), 0);
    const totalSaves = posts.reduce((sum, p) => sum + (p.metrics?.saves || 0), 0);

    const avgEngagementRate =
      posts.length > 0
        ? posts.reduce((sum, p) => sum + (p.metrics?.engagement_rate || 0), 0) /
          posts.length
        : 0;

    return {
      user: {
        username: user.instagram_username,
        followers: user.follower_count,
      },
      overall: {
        total_posts: totalPosts,
        total_likes: totalLikes,
        total_comments: totalComments,
        total_views: totalViews,
        total_saves: totalSaves,
        avg_engagement_rate: parseFloat(avgEngagementRate.toFixed(2)),
      },
      posts: posts,
    };
  }
}
