import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function DELETE(request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const commentId = searchParams.get('commentId');
  
  if (!commentId) {
    return Response.json({ error: "commentId required" }, { status: 400 });
  }

  const r = await fetch(`https://www.googleapis.com/youtube/v3/comments?id=${encodeURIComponent(commentId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${session.accessToken}` }
  });

  if (r.status === 204) {
    return new Response(null, { status: 204 });
  }

  const data = await r.json();
  return Response.json(data, { status: r.status });
}
