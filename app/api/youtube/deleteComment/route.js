import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.accessToken) return res.status(401).json({ error: "Not signed in" });

  const { commentId } = req.query;
  if (!commentId) return res.status(400).json({ error: "commentId required" });

  const r = await fetch(`https://www.googleapis.com/youtube/v3/comments?id=${encodeURIComponent(commentId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${session.accessToken}` }
  });
  if (r.status === 204) return res.status(204).end();
  const data = await r.json();
  res.status(r.ok ? 200 : r.status).json(data);
}
