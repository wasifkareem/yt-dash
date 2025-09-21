// app/api/youtube/updateVideo/route.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { videoId, title, description } = await request.json();
  if (!videoId) {
    return NextResponse.json({ error: "videoId required" }, { status: 400 });
  }

  const current = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(videoId)}`,
    { headers: { Authorization: `Bearer ${session.accessToken}` } }
  ).then((r) => r.json());

  const snippet = current.items && current.items[0] && current.items[0].snippet;
  if (!snippet) {
    return NextResponse.json({ error: "Video not found / no snippet" }, { status: 400 });
  }

  snippet.title = title ?? snippet.title;
  snippet.description = description ?? snippet.description;

  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      id: videoId,
      snippet
    })
  });

  const data = await r.json();
  return NextResponse.json(data, { status: r.ok ? 200 : r.status });
}
