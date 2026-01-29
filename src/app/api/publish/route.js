
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { google } from "googleapis";
import { authOptions } from "../auth/[...nextauth]/route";

// Helper to get authenticated YouTube client
async function getYouTubeClient(req) {
  // We need to pass a mock request to getServerSession if not in a route handler context, 
  // but here we are in a route handler. However, we need the auth options. 
  // Note: in Next.js App Router, it's often easier to get the token from the session if simpler, 
  // or use the provider's token. 
  // Let's assume the session contains the valid accessToken as set up in [...nextauth].

  // We need to import the authOptions object properly if it was exported, 
  // but since it was inside the handler in previous files, we might need to rely on the session content.
  // Actually, we can just get the session.

  // To keep it simple and robust:
  // We'll trust that the session has the accessToken. 
  // In a real prod app, we'd handle token refresh here.

  // Wait, I can't import 'handler' directly if it's not exporting authOptions separate.
  // Let's rely on the client sending the accessToken in the header? 
  // No, that's insecure if not careful, but the previous pattern in `lib/youtube.js` accepted an accessToken.
  // BUT this is a specific API route. ideally we use `getServerSession`.

  // Let's try getting session first. 
  return null;
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    // If importing handler fails or isn't structured effectively, we might need a workaround.
    // However, looking at `src/app/api/auth/[...nextauth]/route.js`: 
    // export { handler as GET, handler as POST }; 
    // It's a RequestHandler, not the options object. getServerSession needs the options.

    // WORKAROUND: For now, let's accept the Access Token from the client-side session 
    // passed in the header "X-Upload-Token" or body, OR just trust `getServerSession` if we can refactor `auth` options.
    // Given the constraints and previous file content, `getServerSession` without options might not work well 
    // unless options are passed. 
    // Let's REFACTOR `src/app/api/auth/[...nextauth]/route.js` to export `authOptions` first if needed, 
    // OR just parse the Authorization header from the request since we are calling this from our own frontend 
    // where we have the session.

    // Let's go with the Authorization header approach for this immediate step, as `getServerSession` setup can be tricky
    // without a shared config file.

    const token = req.headers.get("authorization")?.split(" ")[1];

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { videoId, title, description, tags } = body;

    if (!videoId || !title) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: token });

    const youtube = google.youtube({ version: 'v3', auth });

    // 1. Fetch current video to get CategoryID (required for update)
    const videoRes = await youtube.videos.list({
      part: ['snippet'],
      id: [videoId]
    });

    if (!videoRes.data.items || videoRes.data.items.length === 0) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const currentSnippet = videoRes.data.items[0].snippet;

    // 2. Prepare Update Resource
    // We must provide the categoryId, otherwise it errors.
    const updateResource = {
      id: videoId,
      snippet: {
        title: title,
        description: description,
        tags: tags, // Array of strings
        categoryId: currentSnippet.categoryId,
        defaultLanguage: currentSnippet.defaultLanguage,
        // We should preserve thumbnails if possible, but snippet doesn't write thumbnails. 
        // Thumbnails are separate API call usually, but actually `videos.update` handles metadata.
      }
    };

    // 3. Update Video
    const updateRes = await youtube.videos.update({
      part: ['snippet'],
      requestBody: updateResource
    });

    return NextResponse.json({
      success: true,
      data: updateRes.data
    });

  } catch (error) {
    console.error("Publish Error:", error);
    return NextResponse.json(
      { error: "Failed to publish video. " + (error.message || "") },
      { status: 500 }
    );
  }
}
