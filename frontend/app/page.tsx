'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface Post {
  id: number;
  instagram_post_id: string;
  caption: string;
  media_type: string;
  media_url: string;
  permalink: string;
  posted_at: string;
  metrics: {
    likes: number;
    comments: number;
    views: number;
    shares: number;
    saves: number;
    engagement_rate: number;
  } | null;
}

interface Stats {
  user: {
    username: string;
    followers: number;
  };
  overall: {
    total_posts: number;
    total_likes: number;
    total_comments: number;
    total_views: number;
    total_saves: number;
    avg_engagement_rate: number;
  };
  posts: Post[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/posts/stats');
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
        setError('');
      } else {
        setError('No data available. Please sync your Instagram posts first.');
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Failed to load stats. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const syncInstagram = async () => {
    try {
      setSyncing(true);
      setError('');

      const response = await fetch('http://localhost:3001/instagram/sync', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        alert(`✅ Successfully synced ${data.data.postsCount} posts!`);
        await fetchStats();
      } else {
        setError(data.error || 'Failed to sync Instagram');
      }
    } catch (err) {
      console.error('Error syncing:', err);
      setError('Failed to sync. Check your Instagram access token in backend/.env');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                📊 InsightMe
              </h1>
              <p className="text-gray-600 mt-1">
                {stats?.user.username
                  ? `@${stats.user.username} • ${stats.user.followers.toLocaleString()} followers`
                  : 'Instagram Analytics Dashboard'}
              </p>
            </div>
            <button
              onClick={syncInstagram}
              disabled={syncing}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {syncing ? '🔄 Syncing...' : '🔄 Sync Instagram'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6">
            <p className="font-semibold">⚠️ Error</p>
            <p>{error}</p>
          </div>
        )}

        {stats && (
          <>
            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="stat-card">
                <p className="text-gray-600 text-sm font-medium">Total Posts</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.overall.total_posts}
                </p>
              </div>
              <div className="stat-card">
                <p className="text-gray-600 text-sm font-medium">Total Likes</p>
                <p className="text-3xl font-bold text-primary-600 mt-2">
                  {stats.overall.total_likes.toLocaleString()}
                </p>
              </div>
              <div className="stat-card">
                <p className="text-gray-600 text-sm font-medium">
                  Total Comments
                </p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {stats.overall.total_comments.toLocaleString()}
                </p>
              </div>
              <div className="stat-card">
                <p className="text-gray-600 text-sm font-medium">
                  Avg Engagement
                </p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {stats.overall.avg_engagement_rate.toFixed(2)}%
                </p>
              </div>
            </div>

            {/* Posts Grid */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Your Posts
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stats.posts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  >
                    {/* Post Image */}
                    <div className="relative h-64 bg-gray-200">
                      {post.media_url ? (
                        <img
                          src={post.media_url}
                          alt={post.caption || 'Instagram post'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-gray-400 text-4xl">
                            {post.media_type === 'VIDEO' ? '🎥' : '📸'}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                        {post.media_type}
                      </div>
                    </div>

                    {/* Post Details */}
                    <div className="p-4">
                      <p className="text-gray-700 text-sm line-clamp-2 mb-3">
                        {post.caption || 'No caption'}
                      </p>

                      {post.metrics && (
                        <>
                          {/* Metrics */}
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            <div className="flex items-center text-sm">
                              <span className="mr-1">❤️</span>
                              <span className="font-semibold">
                                {post.metrics.likes.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <span className="mr-1">💬</span>
                              <span className="font-semibold">
                                {post.metrics.comments.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <span className="mr-1">👁️</span>
                              <span className="font-semibold">
                                {post.metrics.views.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <span className="mr-1">💾</span>
                              <span className="font-semibold">
                                {post.metrics.saves.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          {/* Engagement Rate */}
                          <div className="bg-primary-50 rounded px-3 py-2">
                            <p className="text-xs text-primary-700 font-medium">
                              Engagement Rate
                            </p>
                            <p className="text-lg font-bold text-primary-900">
                              {post.metrics.engagement_rate.toFixed(2)}%
                            </p>
                          </div>
                        </>
                      )}

                      {/* View on Instagram */}
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 block text-center text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        View on Instagram →
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {stats.posts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">
                    No posts yet. Click "Sync Instagram" to load your posts!
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
