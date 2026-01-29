
"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession, signIn } from "next-auth/react";
import { getChannelStats, getVideos } from '@/lib/youtube';

export default function Home() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (status === 'loading') return;

      const accessToken = session?.accessToken || "";

      const channelStats = await getChannelStats(accessToken);
      const videoData = await getVideos(accessToken);

      setStats(channelStats);
      setVideos(videoData.slice(0, 3)); // Only show top 3
      setLoading(false);
    }
    fetchData();
  }, [session, status]);

  if (status === 'loading' || loading) {
    return <div className="container p-8 text-center animate-in">Loading Dashboard...</div>;
  }

  // If not logged in and no mock data fallback (logic in getChannelStats handles fallback, but let's be explicit)
  if (!session && !stats) {
    return (
      <div className="container animate-in flex flex-col items-center justify-center h-[50vh]">
        <h1 className="text-2xl font-bold mb-4">Welcome to YT Growth</h1>
        <p className="text-muted mb-6">Connect your YouTube channel to see real analytics.</p>
        <button onClick={() => signIn("google")} className="btn-primary">
          Connect YouTube Channel
        </button>
      </div>
    );
  }

  return (
    <div className="container animate-in">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold gradient-text">Dashboard Overview</h1>
          <p className="text-muted">Welcome back, {session?.user?.name || "Guest"}!</p>
          {session && (
            <div className="text-[10px] text-gray-600 mt-1 font-mono">
              Debug: Token {session.accessToken ? `Present (${session.accessToken.substring(0, 10)}...)` : "Missing"}
              | Status: {status}
            </div>
          )}
        </div>
        <Link href="/seo-studio">
          <button className="btn-primary">
            + New Analysis
          </button>
        </Link>
      </header>

      {/* Error Display */}
      {stats?.error && (
        <div className="p-4 mb-6 bg-red-900/50 border border-red-500 rounded text-red-200">
          <strong>Connection Error:</strong> {stats.error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-6">
          <h3 className="text-muted text-sm mb-2">Total Views</h3>
          <div className="text-2xl font-bold">{stats?.error ? '-' : parseInt(stats?.viewCount || 0).toLocaleString()}</div>
          <div className="text-sm mt-1 text-muted">Lifetime Views</div>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-muted text-sm mb-2">Subscribers</h3>
          <div className="text-2xl font-bold">{stats?.error ? '-' : parseInt(stats?.subscriberCount || 0).toLocaleString()}</div>
          <div className="text-sm mt-1 text-muted">Total Audience</div>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-muted text-sm mb-2">Total Videos</h3>
          <div className="text-2xl font-bold">{stats?.error ? '-' : (stats?.videoCount || 0)}</div>
          <div className="text-green-400 text-sm mt-1">Uploads</div>
        </div>
      </div>

      {/* Recent Optimized Videos */}
      <h2 className="text-lg font-bold mb-4">Recent Uploads</h2>
      <div className="glass-panel p-6">
        <div className="flex flex-col gap-4">
          {videos.length > 0 ? videos.map((video) => (
            <div key={video.id} className="flex items-center justify-between p-4 rounded bg-[var(--background)] border border-[var(--border)]">
              <div className="flex items-center gap-4">
                <div className="w-16 h-9 bg-gray-700 rounded overflow-hidden relative">
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="font-bold truncate max-w-[250px]">{video.title}</div>
                  <div className="text-xs text-muted">{parseInt(video.views).toLocaleString()} views • {video.likes} likes</div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right hidden md:block">
                  <div className={`text-sm font-bold ${video.seoScore > 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {video.seoScore}/100
                  </div>
                  <div className="text-xs text-muted">SEO Score</div>
                </div>
                <Link href={`/audit/${video.id}`} className="text-xs font-medium text-blue-500 hover:text-blue-400 transition-colors">
                  Analyze →
                </Link>
              </div>
            </div>
          )) : (
            <div className="text-center text-muted">No videos found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
