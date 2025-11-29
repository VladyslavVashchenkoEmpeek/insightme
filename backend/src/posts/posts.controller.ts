import { Controller, Get } from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * GET /posts
   * Get all posts with their latest metrics
   */
  @Get()
  async getAllPosts() {
    const posts = await this.postsService.getAllPostsWithMetrics();
    return {
      success: true,
      data: posts,
    };
  }

  /**
   * GET /posts/stats
   * Get overall statistics and all posts
   */
  @Get('stats')
  async getStats() {
    const stats = await this.postsService.getOverallStats();
    return {
      success: true,
      data: stats,
    };
  }
}
