
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json([]);
  }

  try {
    // Fetch suggestions from Google/YouTube Autocomplete API
    const response = await fetch(
      `http://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(query)}`
    );

    // Result format: ["query", ["suggestion1", "suggestion2", ...]]
    const data = await response.json();
    const suggestions = data[1] || [];

    return NextResponse.json(suggestions);
  } catch (error) {
    console.error('Suggestion Fetch Error:', error);
    return NextResponse.json([], { status: 500 });
  }
}
