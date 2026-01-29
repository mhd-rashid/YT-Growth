
// Mock data service for YouTube API

export const mockChannelStats = {
  viewCount: "1254300",
  subscriberCount: "45200",
  videoCount: "142",
};

export const mockVideos = [
  {
    id: "v1",
    title: "How to Build a Next.js App in 2026",
    description: "In this video, we will learn how to build a scalable Next.js application using the latest features...",
    thumbnail: "https://via.placeholder.com/320x180.png?text=NextJS+Tutorial",
    views: "1200",
    likes: "150",
    tags: ["nextjs", "react", "web development", "tutorial"],
    seoScore: 92,
  },
  {
    id: "v2",
    title: "Python vs JavaScript - Which is better?",
    description: "Comparing the two most popular programming languages...",
    thumbnail: "https://via.placeholder.com/320x180.png?text=Python+vs+JS",
    views: "5400",
    likes: "320",
    tags: ["python", "javascript", "coding"],
    seoScore: 78,
  },
  {
    id: "v3",
    title: "Day in the Life of a Software Engineer",
    description: "Vlog about my daily routine.",
    thumbnail: "https://via.placeholder.com/320x180.png?text=Vlog",
    views: "8900",
    likes: "800",
    tags: ["vlog", "software engineer", "lifestyle"],
    seoScore: 65,
  }
];

export const analyzeSeo = (title, description, tags) => {
  let score = 0;
  let subScores = { title: 0, description: 0, tags: 0 };
  const checks = [];

  // --- Strict "Real-World" SEO Scoring values ---
  // Total: 100

  // 1. TITLE (Max 35)
  // - Optimal Length (60 chars): 10
  // - Exact Target Keyword (First Tag) in Title: 15 (Critical)
  // - Keyword Prominence (Starts with Keyword): 5
  // - Power Words/Numbers: 5

  // Check Top 3 tags for triangulation (more forgiving than just #1)
  const topTags = tags.slice(0, 3).map(t => t.toLowerCase());

  // Clean text for loose matching (remove special chars, extra spaces)
  const cleanTitle = title.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ');

  // Loose Match Finder
  const foundKeyword = topTags.find(t => {
    // 1. Exact Includes
    if (title.toLowerCase().includes(t)) return true;

    // 2. Loose Match (Check if all words in tag exist in title, ignorant of order/punctuation)
    const tagWords = t.split(/\s+/).filter(w => w.length > 2);
    if (tagWords.length > 0 && tagWords.every(w => cleanTitle.includes(w))) return true;

    return false;
  });

  // Use found keyword or fallback to first tag for messages
  const targetKeyword = foundKeyword || (tags.length > 0 ? tags[0].toLowerCase() : "");

  // Title Length (10)
  if (title.length >= 20 && title.length <= 60) {
    subScores.title += 10;
    score += 10;
    checks.push({ passed: true, message: "Title length is perfect (20-60 chars)" });
  } else if (title.length > 60 && title.length <= 70) {
    subScores.title += 5;
    score += 5;
    checks.push({ passed: true, message: "Title is acceptable but risks truncation (>60 chars)" });
  } else {
    checks.push({ passed: false, message: "Title too short or too long. Aim for ~60 chars." });
  }

  // Triangulation (15) - CRITICAL
  if (tags.length === 0) {
    checks.push({ passed: false, message: `CRITICAL: No tags found. Add tags to enable keyword matching.` });
  } else if (foundKeyword) {
    subScores.title += 15;
    score += 15;
    checks.push({ passed: true, message: `Title includes top keyword: "${foundKeyword}"` });
  } else {
    // Cross-Language / Script Detection Check
    const isMalayalam = /[\u0D00-\u0D7F]/.test(title);
    if (isMalayalam) {
      // Relaxed Rule for Malayalam/Native Scripts if no English match found
      subScores.title += 10; // Give partial credit
      score += 10;
      checks.push({ passed: true, message: `Native Script detected. Keyword match waived (partial credit). Tip: Include English keyword like "${targetKeyword}" for broader reach.` });
    } else {
      checks.push({ passed: false, message: `MISSING CRITICAL: Include one of your top 3 tags in the Title (e.g., "${targetKeyword}")` });
    }
  }

  // Keyword Prominence (5) - Bonus if keyword is in first 30 chars
  if (foundKeyword && title.toLowerCase().indexOf(foundKeyword) < 30) {
    subScores.title += 5;
    score += 5;
    checks.push({ passed: true, message: "Keyword is front-loaded in Title (Prominence)" });
  } else if (/[\u0D00-\u0D7F]/.test(title)) {
    // Auto-pass prominence for Malayalam as sentence structure varies
    subScores.title += 5;
    score += 5;
    checks.push({ passed: true, message: "Native Script detected. Prominence check passed." });
  }

  // Power Elements (Numbers/Brackets/PowerWords) (5)
  // Updated regex to include more click-worthy terms + Malayalam Support
  // Malayalam Power Words: റിവ്യൂ (Review), വിശേഷങ്ങൾ (News/Details), വില (Price), 2026 (Year), കിടിലൻ (Awesome), മാസ് (Mass)
  const powerRegex = /\d|[\[\(\]\|\)]|best|guide|review|vs|2026|secret|ultimate|hack|how to|tutorial|റിവ്യൂ|വിശേഷങ്ങൾ|വില|കിടിലൻ|മാസ്|പൊളി|എങ്ങനെ|ഭീകരൻ/;
  // Also check for Emojis or Exclamation marks which are universal "Power" elements
  const excitementRegex = /[!|?|\p{Extended_Pictographic}]/u;

  if (powerRegex.test(title.toLowerCase()) || excitementRegex.test(title)) {
    subScores.title += 5;
    score += 5;
    checks.push({ passed: true, message: "Title uses Click-Through triggers (Numbers/PowerWords/Emojis)" });
  } else {
    checks.push({ passed: false, message: "Add a Number, Year, Emoji or 'Best' to boost CTR" });
  }

  // 2. DESCRIPTION (Max 35)
  // - Length > 200: 5
  // - Target Keyword in First 2 Lines (Snippet): 15 (Critical)
  // - Related Tags in Description (Density): 10
  // - Hashtags: 5

  // Length (5)
  if (description.length > 200) {
    subScores.description += 5;
    score += 5;
    checks.push({ passed: true, message: "Description depth is good" });
  } else {
    checks.push({ passed: false, message: "Description too short." });
  }

  // Snippet Optimization (15) - Keyword in first 150 chars
  const snippet = description.slice(0, 150).toLowerCase();

  const snippetMatch = targetKeyword && (
    snippet.includes(targetKeyword) ||
    (/[\u0D00-\u0D7F]/.test(description) && description.length > 50) // Loose pass for long Malayalam descriptions
  );

  if (snippetMatch) {
    subScores.description += 15;
    score += 15;
    checks.push({ passed: true, message: "Target keyword (or native content) found in snippet" });
  } else {
    checks.push({ passed: false, message: `CRITICAL: Put "${targetKeyword}" in the first sentence of description` });
  }

  // Keyword Density (10) - Check if other tags appear
  // Relax logic for loose matching
  const otherTags = tags.slice(1, 6).map(t => t.toLowerCase()); // Check next 5 tags
  const foundTags = otherTags.filter(t => {
    if (description.toLowerCase().includes(t)) return true;
    // Loose match for description too
    const words = t.split(" ");
    return words.length > 1 && words.every(w => description.toLowerCase().includes(w));
  });

  if (foundTags.length >= 3) {
    subScores.description += 10;
    score += 10;
    checks.push({ passed: true, message: "Description properly reinforces related keywords" });
  } else if (foundTags.length >= 1) {
    subScores.description += 5;
    score += 5;
    checks.push({ passed: true, message: "Good start, include more related tags in sentences" }); // Partial
  } else {
    checks.push({ passed: false, message: "Description lacks related keywords. Write naturally using your tags." });
  }

  // Hashtags (5)
  if ((description.match(/#/g) || []).length >= 3) {
    subScores.description += 5;
    score += 5;
    checks.push({ passed: true, message: "Hashtags present (helps discovery)" });
  } else {
    checks.push({ passed: false, message: "Add 3 relevant hashtags at end of description" });
  }

  // 3. TAGS (Max 30)
  // - Count 10+ (10)
  // - Target Keyword is #1 Tag (Triangulation): 10
  // - Long Tail Consistency (Average tag length > 3 chars): 10

  // Count (10)
  if (tags.length >= 10) {
    subScores.tags += 10;
    score += 10;
    checks.push({ passed: true, message: "Tag volume is healthy (10+)" });
  } else {
    checks.push({ passed: false, message: "Add more tags (need 10+ minimum)" });
  }

  // Triangulation / First Tag (10)
  // We already assumed tags[0] is target, but explicitly rewarding this structure
  // encourages user to order tags correctly.
  if (targetKeyword && tags.length > 0 && tags[0].length > 3) {
    subScores.tags += 10;
    score += 10;
    checks.push({ passed: true, message: "Primary keyword defined (First Tag)" });
  }

  // Variety/Long-tail (10)
  const avgLen = tags.reduce((acc, t) => acc + t.length, 0) / (tags.length || 1);
  if (avgLen > 10) { // e.g. "youtube seo tutorial" is ~20 chars. "seo" is 3. 
    subScores.tags += 10;
    score += 10;
    checks.push({ passed: true, message: "Good use of Long-Tail keywords" });
  } else {
    checks.push({ passed: false, message: "Tags are too generic. Use specific phrases (Long-Tail)." });
  }

  return { score, subScores, checks };
};

export async function getChannelStats(accessToken = "") {
  if (!accessToken) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockChannelStats;
  }

  try {
    // Fetch "mine" channel
    const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const data = await response.json();

    if (data.error) {
      console.error("YouTube API Full Response:", JSON.stringify(data, null, 2));
      return { error: data.error.message || "API Error" };
    }

    if (data.items && data.items.length > 0) {
      const stats = data.items[0].statistics;
      return {
        viewCount: stats.viewCount,
        subscriberCount: stats.subscriberCount,
        videoCount: stats.videoCount,
      };
    }
    return { error: "No channel found for this account." };
  } catch (error) {
    console.error("API Error:", error);
    return { error: error.message };
  }
}

export async function getVideos(accessToken = "") {
  if (!accessToken) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockVideos;
  }

  try {
    // 1. Get "mine" Uploads Playlist ID
    const channelRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const channelData = await channelRes.json();

    if (!channelData.items || channelData.items.length === 0) return mockVideos;

    const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

    // 2. Get Videos from Playlist
    const playlistRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=10`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const playlistData = await playlistRes.json();

    if (!playlistData.items) return mockVideos;

    // 3. Get Video Statistics (Views, Likes, Tags)
    const videoIds = playlistData.items.map(item => item.snippet.resourceId.videoId).join(',');
    const videosRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoIds}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const videosData = await videosRes.json();

    if (!videosData.items) return mockVideos;

    return videosData.items.map(video => {
      const snippet = video.snippet;
      const stats = video.statistics;
      const { score, subScores, checks } = analyzeSeo(snippet.title, snippet.description, snippet.tags || []);

      return {
        id: video.id,
        title: snippet.title,
        description: snippet.description,
        thumbnail: snippet.thumbnails.medium.url,
        views: stats.viewCount,
        likes: stats.likeCount,
        tags: snippet.tags || [],
        seoScore: score,
        seoSubScores: subScores,
        seoChecks: checks,
        commentCount: stats.commentCount || 0
      };
    });

  } catch (error) {
    console.error("API Error:", error);
    return mockVideos;
  }
}

const categoryMap = {
  1: "Film & Animation",
  2: "Autos & Vehicles",
  10: "Music",
  15: "Pets & Animals",
  17: "Sports",
  18: "Short Movies",
  19: "Travel & Events",
  20: "Gaming",
  21: "Videoblogging",
  22: "People & Blogs",
  23: "Comedy",
  24: "Entertainment",
  25: "News & Politics",
  26: "Howto & Style",
  27: "Education",
  28: "Science & Technology",
  29: "Nonprofits & Activism",
};

export async function getVideo(id, accessToken = "") {
  if (!accessToken || !id) return null;

  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const data = await res.json();

    if (!data.items || data.items.length === 0) return null;

    const video = data.items[0];
    const snippet = video.snippet;
    const stats = video.statistics;
    const { score, subScores, checks } = analyzeSeo(snippet.title, snippet.description, snippet.tags || []);

    return {
      id: video.id,
      title: snippet.title,
      description: snippet.description,
      thumbnail: snippet.thumbnails.high?.url || snippet.thumbnails.medium.url,
      views: stats.viewCount,
      likes: stats.likeCount,
      tags: snippet.tags || [],
      category: categoryMap[snippet.categoryId] || "General",
      seoScore: score,
      seoSubScores: subScores,
      seoChecks: checks,
      commentCount: stats.commentCount || 0,
      publishedAt: snippet.publishedAt
    };
  } catch (error) {
    console.error("Error fetching video:", error);
    return null;
  }
}
