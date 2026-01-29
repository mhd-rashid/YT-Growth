"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";

export default function TrendsPage() {
  const { data: session } = useSession();
  const [keyword, setKeyword] = useState("");
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchTrends = async (e) => {
    if (e) e.preventDefault();
    if (!session) return signIn("google");

    setLoading(true);
    setVideos([]);
    setSearched(true);

    try {
      const res = await fetch("/api/trends", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.accessToken}`
        },
        body: JSON.stringify({ keyword })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setVideos(data.videos || []);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Calculate "Virality" (Views per day)
  const getViralityScore = (viewCount, publishedAt) => {
    const views = parseInt(viewCount);
    const days = (new Date() - new Date(publishedAt)) / (1000 * 60 * 60 * 24);
    const score = Math.round(views / (days < 1 ? 1 : days));
    return score;
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num);
  };

  return (
    <div className="container animate-in pb-20">
      <header className="mb-8">
        <h1 className="text-2xl font-bold gradient-text">Niche Trend Hunter</h1>
        <p className="text-gray-400 text-sm">Find the hottest videos in your niche right now.</p>
      </header>

      {/* Search Bar */}
      <div className="bg-[#1E293B] border border-gray-700/50 rounded-2xl p-6 mb-8 shadow-xl">
        <form onSubmit={fetchTrends} className="flex gap-4">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter Niche (e.g., Minecraft, Cooking, Tech)..."
            className="flex-1 p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className={`px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2 ${loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20"
              }`}
          >
            {loading ? "Searching..." : "🚀 Find Trends"}
          </button>
        </form>
      </div>

      {/* Grid Results */}
      {videos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map((video) => {
            const views = video.statistics?.viewCount || 0;
            const virality = getViralityScore(views, video.snippet.publishedAt);

            return (
              <div key={video.id} className="group bg-[#0B0E14] border border-[#1E293B] rounded-xl overflow-hidden hover:border-blue-500/50 transition-all hover:transform hover:-translate-y-1 hover:shadow-2xl">
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden">
                  <img src={video.snippet.thumbnails.high.url} alt={video.snippet.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                    {/* Duration could go here if we fetched detail parts */}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-sm font-bold text-white line-clamp-2 mb-2 group-hover:text-blue-400 transition-colors">
                    {video.snippet.title}
                  </h3>
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-xs text-gray-400 truncate">{video.snippet.channelTitle}</p>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-2 bg-[#1E293B]/50 rounded-lg p-2">
                    <div className="text-center">
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">Views</div>
                      <div className="text-xs font-bold text-white">{formatNumber(views)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">Virality/Day</div>
                      <div className="text-xs font-bold text-green-400">🔥 {formatNumber(virality)}</div>
                    </div>
                  </div>

                  <div className="mt-3 text-[10px] text-gray-500 text-right">
                    {new Date(video.snippet.publishedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        searched && !loading && (
          <div className="text-center py-20 text-gray-500">
            <span className="text-4xl block mb-4">🏜️</span>
            No trending videos found for this niche recently. Try a broader term.
          </div>
        )
      )}

      {!searched && !loading && (
        <div className="text-center py-20 text-gray-600">
          <span className="text-4xl block mb-4">🔎</span>
          Enter a keyword to see what's popping off on YouTube this week.
        </div>
      )}
    </div>
  );
}
