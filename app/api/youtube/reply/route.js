import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { parentId, text } = await request.json();
  
  if (!parentId || !text) {
    return NextResponse.json({ error: "parentId and text required" }, { status: 400 });
  }

  const url = `https://www.googleapis.com/youtube/v3/comments?part=snippet`;
  
  const r = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${session.accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      snippet: {
        parentId,
        textOriginal: text
      }
    })
  });
  
  const data = await r.json();
  return NextResponse.json(data, { status: r.ok ? 200 : r.status });
}
