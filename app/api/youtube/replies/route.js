import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parentId = searchParams.get('parentId');
  
  if (!parentId) {
    return NextResponse.json({ error: "parentId required" }, { status: 400 });
  }

  const url = `https://www.googleapis.com/youtube/v3/comments?part=snippet&parentId=${parentId}&textFormat=plainText`;
  
  const r = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${session.accessToken}`
    }
  });
  
  const data = await r.json();
  return NextResponse.json(data, { status: r.ok ? 200 : r.status });
}
