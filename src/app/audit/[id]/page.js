
"use client";

import { useEffect, useState } from 'react';
import { useSession, signIn } from "next-auth/react";
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getVideo } from '@/lib/youtube';

export default function VideoAuditPage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVideo() {
      if (status === "loading") return;
      if (!session) {
        setLoading(false);
        return;
      }

      const data = await getVideo(id, session.accessToken);
      setVideo(data);
      setLoading(false);
    }
    fetchVideo();
  }, [id, session, status]);

  if (loading) return <div className="flex bg-[#0F1119] h-screen items-center justify-center text-white">Loading Analysis...</div>;

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#0F1119] text-white gap-4">
        <h2>Please Sign In to analyze videos</h2>
        <button onClick={() => signIn("google")} className="btn-primary">Sign In</button>
      </div>
    );
  }

  if (!video) return <div className="p-8 text-white">Video not found.</div>;

  return (
    <div className="container py-8 max-w-5xl animate-in fade-in">
      <Link href="/" className="text-gray-400 hover:text-white mb-6 inline-flex items-center gap-2 text-sm">
        ← Back to Dashboard
      </Link>

      {/* Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Thumbnail / Preview */}
        <div className="lg:col-span-1">
          <div className="aspect-video rounded-xl overflow-hidden border border-gray-800 shadow-2xl">
            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Title & High Level Stats */}
        <div className="lg:col-span-2 flex flex-col justify-center">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-400 border border-blue-800 mb-3">
                {video.category}
              </div>
              <h1 className="text-2xl font-bold text-white mb-2 leading-tight">{video.title}</h1>
              <p className="text-gray-400 text-sm line-clamp-2">{video.description}</p>
            </div>
            <div className="text-center bg-[#1E293B] p-4 rounded-xl border border-gray-700 min-w-[200px]">
              <div className={`text-4xl font-bold ${video.seoScore >= 80 ? 'text-green-500' : 'text-yellow-500'}`}>
                {video.seoScore}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-4">SEO Score</div>

              {/* Sub Scores Mini Grid */}
              {video.seoSubScores && (
                <div className="flex justify-between items-center text-xs mb-4 px-2">
                  <div className="text-center">
                    <div className="font-bold text-gray-300">Title</div>
                    <div className={`${video.seoSubScores.title >= 30 ? 'text-green-400' : 'text-yellow-500'}`}>{video.seoSubScores.title}/40</div>
                  </div>
                  <div className="w-px h-6 bg-gray-700"></div>
                  <div className="text-center">
                    <div className="font-bold text-gray-300">Desc</div>
                    <div className={`${video.seoSubScores.description >= 30 ? 'text-green-400' : 'text-yellow-500'}`}>{video.seoSubScores.description}/40</div>
                  </div>
                  <div className="w-px h-6 bg-gray-700"></div>
                  <div className="text-center">
                    <div className="font-bold text-gray-300">Tags</div>
                    <div className={`${video.seoSubScores.tags >= 20 ? 'text-green-400' : 'text-yellow-500'}`}>{video.seoSubScores.tags}/20</div>
                  </div>
                </div>
              )}

              <Link
                href={`/seo-studio?videoId=${video.id}&title=${encodeURIComponent(video.title)}&description=${encodeURIComponent(video.description)}&tags=${encodeURIComponent(video.tags.join(","))}`}
                className="inline-block w-full py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-lg shadow-blue-900/20"
              >
                Optimize in Studio ⚡
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-auto">
            <div className="bg-[#1E293B] p-3 rounded-lg border border-gray-800">
              <div className="text-xl font-semibold text-white">{parseInt(video.views).toLocaleString()}</div>
              <div className="text-xs text-gray-500">Views</div>
            </div>
            <div className="bg-[#1E293B] p-3 rounded-lg border border-gray-800">
              <div className="text-xl font-semibold text-white">{parseInt(video.likes).toLocaleString()}</div>
              <div className="text-xs text-gray-500">Likes</div>
            </div>
            <div className="bg-[#1E293B] p-3 rounded-lg border border-gray-800">
              <div className="text-xl font-semibold text-white">{video.tags.length}</div>
              <div className="text-xs text-gray-500">Tags Used</div>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Analysis Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Why it failed / succeeded */}
        <div className="bg-[#0E0F11] border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <span className="text-blue-500">🔍</span> Analysis Report
          </h3>
          <div className="space-y-4">
            {video.seoChecks.map((check, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-lg bg-[#151720] border border-gray-800/50">
                <div className={`mt-0.5 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${check.passed ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                  }`}>
                  {check.passed ? '✓' : '!'}
                </div>
                <div>
                  <h4 className={`text-sm font-semibold mb-1 ${check.passed ? 'text-gray-200' : 'text-red-200'}`}>
                    {check.passed ? 'Passed Check' : 'Issue Detected'}
                  </h4>
                  <p className="text-sm text-gray-400 leading-relaxed">{check.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How to Improve */}
        <div className="bg-[#0E0F11] border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <span className="text-purple-500">🚀</span> How to Improve
          </h3>

          <div className="space-y-6">
            {video.seoChecks.filter(c => !c.passed).length === 0 ? (
              <div className="text-center py-10">
                <div className="text-6xl mb-4">🎉</div>
                <h4 className="text-xl font-bold text-white mb-2">Perfect Score!</h4>
                <p className="text-gray-400">You've optimized everything we checked. Keep creating great content!</p>
              </div>
            ) : (
              video.seoChecks.filter(c => !c.passed).map((check, i) => (
                <div key={i} className="group">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Recommendation #{i + 1}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-gradient-to-r from-purple-900/10 to-blue-900/10 border border-purple-500/20">
                    <p className="text-sm text-gray-300">
                      {/* Simple heuristic to generate advice based on the error message */}
                      {check.message.includes("Title") && "Try rewriting your title to include specific keywords like the year (2025) or 'How to'."}
                      {check.message.includes("Description") && "Expand your description to at least 200 words. Summarize the video and include your main keywords naturally."}
                      {check.message.includes("tags") && "Use tools like our Tag Generator to find 5-10 relevant tags with high search volume."}
                      {!check.message.match(/Title|Description|tags/i) && "Review this specific metadata field to align with YouTube best practices."}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link href="/chat" className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors">
                        Ask AI Assistant →
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
