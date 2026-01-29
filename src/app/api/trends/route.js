import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { keyword } = await req.json();
    const token = req.headers.get("authorization")?.split(" ")[1];

    if (!token) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: token });
    const youtube = google.youtube({ version: 'v3', auth });

    // Calculate specific date for "recent" (e.g., last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const publishedAfter = sevenDaysAgo.toISOString();

    let response;

    if (keyword) {
      // Niche Search: Find top viewed videos in this niche recently
      response = await youtube.search.list({
        part: ['snippet'],
        q: keyword,
        maxResults: 12,
        order: 'viewCount',
        type: 'video',
        publishedAfter: publishedAfter,
      });
    } else {
      // General Trending (Most Popular)
      response = await youtube.videos.list({
        part: ['snippet', 'statistics'],
        chart: 'mostPopular',
        regionCode: 'US', // Default to US or make dynamic?
        maxResults: 12,
      });
    }

    // Process items
    // Note: 'search' returns items with id object, 'videos' returns items with id string.
    // We also need 'statistics' (viewCount) which 'search' doesn't give directly in one call.
    // For 'search' results, we technically need a second call to 'videos.list' to get view counts.
    // Let's do that to ensure we have view counts for the ranking/display.

    let videos = response.data.items || [];

    if (keyword && videos.length > 0) {
      const videoIds = videos.map(v => v.id.videoId).join(',');
      const statsResponse = await youtube.videos.list({
        part: ['snippet', 'statistics'],
        id: videoIds
      });
      videos = statsResponse.data.items || [];
    }

    return NextResponse.json({ videos });

  } catch (error) {
    console.error("Trends API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch trends. " + (error.message || "") },
      { status: 500 }
    );
  }
}
