import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";



export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { videoId, text } = await request.json();
  if (!videoId || !text) {
    return NextResponse.json({ error: "videoId and text required" }, { status: 400 });
  }

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        snippet: {
          videoId,
          topLevelComment: {
            snippet: {
              textOriginal: text
            }
          }
        }
      })
    }
  );
  
  const data = await response.json();
  return NextResponse.json(data, { status: response.ok ? 200 : response.status });
}
