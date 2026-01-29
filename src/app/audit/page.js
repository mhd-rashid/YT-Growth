
"use client";

import { useEffect, useState } from 'react';
import { useSession, signIn } from "next-auth/react";
import { getVideos, getChannelStats } from '@/lib/youtube';

export default function AuditPage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [auditResults, setAuditResults] = useState({ strengths: [], weaknesses: [] });

  useEffect(() => {
    async function fetchData() {
      if (status === 'loading') return;

      // Use access token if logged in, otherwise mock (empty token)
      const accessToken = session?.accessToken || "";

      const channelStats = await getChannelStats(accessToken);
      const videoData = await getVideos(accessToken);

      setStats(channelStats);
      setVideos(videoData);
      runAudit(channelStats, videoData);
      setLoading(false);
    }
    fetchData();
  }, [session, status]);

  const runAudit = (channelStats, videoData) => {
    const strengths = [];
    const weaknesses = [];

    // Audit logic
    let totalEngagement = 0;
    let totalViews = 0;

    videoData.forEach(v => {
      totalEngagement += parseInt(v.likes || 0) + parseInt(v.commentCount || 0);
      totalViews += parseInt(v.views || 0);
    });

    const avgEngagementRate = totalViews > 0 ? (totalEngagement / totalViews) * 100 : 0;

    if (avgEngagementRate > 5) {
      strengths.push({ title: "High Engagement Rate", desc: `Your audience is very active (${avgEngagementRate.toFixed(1)}%).` });
    } else {
      weaknesses.push({ title: "Low Engagement", desc: "Encourage viewers to like and comment to boost reach." });
    }

    const avgSeoScore = videoData.reduce((acc, v) => acc + v.seoScore, 0) / videoData.length;

    if (avgSeoScore > 80) {
      strengths.push({ title: "Excellent SEO", desc: "Your titles and tags are well-optimized." });
    } else {
      weaknesses.push({ title: "SEO Needs Work", desc: `Avg SEO Score is ${avgSeoScore.toFixed(0)}/100. Use the SEO Studio to improve.` });
    }

    if (videoData.length >= 5) {
      strengths.push({ title: "Good Content Volume", desc: "You have a solid base of recent videos." });
    }

    setAuditResults({ strengths, weaknesses });
  };

  if (status === 'loading' || loading) return <div className="container p-8 text-center animate-in">Running Audit...</div>;

  return (
    <div className="container animate-in">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Channel Audit</h1>
          <p className="text-muted">Deep dive into your channel's strengths and weaknesses.</p>
        </div>
        {!session && (
          <button onClick={() => signIn("google")} className="btn-primary text-sm">
            Connect Channel for Real Data
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="glass-panel p-6 border-l-4 border-l-green-500">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="text-green-400">✅</span> Strengths
          </h2>
          {auditResults.strengths.length > 0 ? (
            <ul className="space-y-4">
              {auditResults.strengths.map((item, i) => (
                <li key={i}>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="text-xs text-muted">{item.desc}</div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Keep uploading to see strengths!</p>}
        </div>

        <div className="glass-panel p-6 border-l-4 border-l-red-500">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="text-red-400">⚠️</span> Opportunities to Improve
          </h2>
          {auditResults.weaknesses.length > 0 ? (
            <ul className="space-y-4">
              {auditResults.weaknesses.map((item, i) => (
                <li key={i}>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="text-xs text-muted">{item.desc}</div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No critical issues found. Great job!</p>}
        </div>
      </div>

      <div className="glass-panel p-6">
        <h3 className="font-bold mb-4">Latest Video Analysis</h3>
        <div className="grid grid-cols-1 gap-4">
          {videos.map(video => (
            <VideoAnalysisCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    </div>
  );
}

function VideoAnalysisCard({ video }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl bg-[#1E293B] border border-[#334155] overflow-hidden transition-all">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#334155]/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-9 bg-gray-800 rounded overflow-hidden flex-shrink-0">
            <img src={video.thumbnail} alt="thumb" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-200 truncate max-w-[200px] md:max-w-md">{video.title}</div>
            <div className="text-xs text-gray-500">{parseInt(video.views).toLocaleString()} views • {video.likes} likes</div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className={`text-lg font-bold ${video.seoScore >= 80 ? 'text-green-500' : video.seoScore >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
              {video.seoScore}
            </div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">Score</div>
          </div>
          <button className="text-gray-400 hover:text-white">
            {expanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {/* Expanded Analysis Details */}
      {expanded && (
        <div className="p-4 bg-[#0F172A] border-t border-[#334155]">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">SEO Report Card</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {video.seoChecks && video.seoChecks.map((check, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${check.passed ? 'bg-green-900/10 border-green-900/30' : 'bg-red-900/10 border-red-900/30'}`}>
                <div className={`text-lg ${check.passed ? 'text-green-500' : 'text-red-500'}`}>
                  {check.passed ? '✓' : '✕'}
                </div>
                <div>
                  <div className={`text-sm font-medium ${check.passed ? 'text-green-200' : 'text-red-200'}`}>
                    {check.passed ? "Passed" : "Failed"}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{check.message}</div>
                </div>
              </div>
            ))}
          </div>
          {video.seoScore < 100 && (
            <div className="mt-4 pt-4 border-t border-[#334155] flex justify-end">
              <a href="/chat" className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                Ask AI how to fix this →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
