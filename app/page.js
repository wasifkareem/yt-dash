'use client'

import { useSession, signIn, signOut } from "next-auth/react";
import { useState, useEffect } from "react";

export default function Home() {
  const { data: session } = useSession();
  const [videoId, setVideoId] = useState("");
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [notes, setNotes] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [newNote, setNewNote] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  
  useEffect(() => {
    const savedVideoId = localStorage.getItem('videoId');
    const savedVideo = localStorage.getItem('video');
    const savedComments = localStorage.getItem('comments');
    const savedNotes = localStorage.getItem('notes');
    
    if (savedVideoId) setVideoId(savedVideoId);
    if (savedVideo) setVideo(JSON.parse(savedVideo));
    if (savedComments) setComments(JSON.parse(savedComments));
    if (savedNotes) setNotes(JSON.parse(savedNotes));
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (videoId) {
      localStorage.setItem('videoId', videoId);
    }
  }, [videoId]);

  useEffect(() => {
    if (video) {
      localStorage.setItem('video', JSON.stringify(video));
    }
  }, [video]);

  useEffect(() => {
    localStorage.setItem('comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);
  
  console.log('video',video)
  console.log('comments',comments)
  console.log('notes',notes)
  console.log('newComment',newComment)

  async function loadVideo() {
    if (!videoId) return;
    const r = await fetch(`/api/youtube/video?videoId=${videoId}`);
    const d = await r.json();
    const videoData = d.items?.[0] ?? null;
    setVideo(videoData);
    if (videoData) {
      setEditTitle(videoData.snippet.title);
      setEditDescription(videoData.snippet.description);
    }
  }

  async function updateVideo() {
    const r = await fetch("/api/youtube/updateVideo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        videoId, 
        title: editTitle, 
        description: editDescription 
      })
    });
    
    if (r.ok) {
      setIsEditing(false);
      loadVideo(); // Reload to show updated data
    }
  }

  function startEditing() {
    setIsEditing(true);
    setEditTitle(video.snippet.title);
    setEditDescription(video.snippet.description);
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditTitle(video.snippet.title);
    setEditDescription(video.snippet.description);
  }

  async function loadComments() {
    if (!videoId) return;
    const r = await fetch(`/api/youtube/commentThreads?videoId=${videoId}`);
    const d = await r.json();
    setComments(d.items || []);
  }

  async function postComment() {
    await fetch("/api/youtube/postComment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, text: newComment })
    });
    setNewComment("");
    loadComments();
  }

  async function deleteComment(commentId) {
    const r = await fetch(`/api/youtube/deleteComment?commentId=${commentId}`, {
      method: "DELETE"
    });
    
    if (r.ok || r.status === 204) {
      loadComments(); // Refresh comments list
    }
  }

  async function loadNotes() {
    const r = await fetch(`/api/notes?videoId=${videoId}`);
    setNotes(await r.json());
  }

  async function addNote() {
    await fetch(`/api/notes?videoId=${videoId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newNote })
    });
    setNewNote("");
    loadNotes();
  }
 
  useEffect(() => {
    if (videoId) {
      loadComments();
      loadNotes();
    }
  }, [videoId]);
  return (
    <div className="min-h-screen bg-gray-50 flex justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <header className="border-b border-gray-100 p-4 flex justify-end items-center">
            {session ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">Signed in as {session.user.email}</span>
                <button 
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-gray-100 h-9 px-3 border border-gray-100"
                  onClick={() => signOut()}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button 
                className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4"
                onClick={() => signIn("google")}
              >
                Sign in with Google
              </button>
            )}
          </header>

          <div className="p-6 space-y-6">
            <div className="flex gap-2">
              <input
                placeholder="Paste your videoId (e.g. wslno0wDSFQ)"
                value={videoId}
                onChange={(e) => setVideoId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-gray-100 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
              />
              <button 
                onClick={loadVideo}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4 whitespace-nowrap"
              >
                Load
              </button>
            </div>

            {video && (
              <div className="space-y-6">
                <div className="rounded-lg border border-gray-100 bg-white p-6">
                  {!isEditing ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="text-xl font-semibold">{video.snippet.title}</h2>
                        <button 
                          onClick={startEditing}
                          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-gray-100 hover:bg-gray-100 h-8 px-3"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{video.snippet.description}</div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">Title:</label>
                        <input 
                          value={editTitle} 
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="flex h-9 w-full rounded-md border border-gray-100 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Description:</label>
                        <textarea 
                          value={editDescription} 
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="flex min-h-[100px] w-full rounded-md border border-gray-100 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-gray-400 resize-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={updateVideo}
                          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4"
                        >
                          Save Changes
                        </button>
                        <button 
                          onClick={cancelEditing}
                          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-gray-100 hover:bg-gray-100 h-9 px-4"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-4 space-y-2">
                    <img src={video.snippet.thumbnails?.default?.url} alt="thumb" className="rounded-md" />
                    <p className="text-sm text-gray-600">Views: {video.statistics.viewCount}</p>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-100 bg-white p-6">
                  <h3 className="text-lg font-semibold mb-4">Comments</h3>
                  <div className="flex gap-2 mb-4">
                    <input 
                      value={newComment} 
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex h-9 w-full rounded-md border border-gray-100 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    />
                    <button 
                      onClick={postComment}
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4 whitespace-nowrap"
                    >
                      Comment
                    </button>
                  </div>
                  <div className="space-y-3">
                    {comments.map((ct) => (
                      <div key={ct.id} className="rounded-md border border-gray-100 p-4 bg-gray-50">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="font-medium text-sm">{ct.snippet.topLevelComment.snippet.authorDisplayName}</div>
                            {session && (
                              <button 
                                onClick={() => deleteComment(ct.snippet.topLevelComment.id)}
                                className="text-red-600 hover:text-red-800 text-xs px-2 py-1 rounded border border-red-200 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-gray-700">{ct.snippet.topLevelComment.snippet.textOriginal}</p>
                          <div className="text-xs text-gray-500">{ct.snippet.totalReplyCount} replies</div>
                          <ReplyBlock thread={ct} refresh={loadComments} videoId={videoId} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-gray-100 bg-blue-50 p-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <div className="flex gap-2 mb-4">
                    <input 
                      value={newNote} 
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add a note..."
                      className="flex h-9 w-full rounded-md border border-gray-100 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    />
                    <button 
                      onClick={addNote}
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4 whitespace-nowrap"
                    >
                      Save note
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div key={n.id} className="rounded-md border border-blue-100 p-3 bg-white">
                        <div className="text-sm text-gray-700">{n.text}</div>
                        <div className="text-xs text-gray-500 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReplyBlock({ thread, refresh, videoId }) {
  const [reply, setReply] = useState("");
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);
  const [repliesLoaded, setRepliesLoaded] = useState(false);

  async function loadReplies() {
    if (repliesLoaded) return;
    const r = await fetch(`/api/youtube/replies?parentId=${thread.snippet.topLevelComment.id}`);
    const data = await r.json();
    setReplies(data.items || []);
    setRepliesLoaded(true);
  }

  async function toggleReplies() {
    if (!showReplies && !repliesLoaded) {
      await loadReplies();
    }
    setShowReplies(!showReplies);
  }

  async function postReply() {
    await fetch("/api/youtube/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId: thread.snippet.topLevelComment.id, text: reply })
    });
    setReply("");
    setRepliesLoaded(false); // Reset to reload replies
    if (showReplies) {
      await loadReplies();
    }
    refresh();
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      {thread.snippet.totalReplyCount > 0 && (
        <button 
          onClick={toggleReplies}
          className="text-sm text-blue-600 hover:text-blue-800 mb-2"
        >
          {showReplies ? 'Hide' : 'Show'} {thread.snippet.totalReplyCount} replies
        </button>
      )}
      
      {showReplies && (
        <div className="space-y-2 mb-3 ml-4 border-l-2 border-gray-100 pl-3">
          {replies.map((replyItem) => (
            <div key={replyItem.id} className="rounded-md border border-gray-100 p-3 bg-gray-50">
              <div className="font-medium text-xs text-gray-600 mb-1">
                {replyItem.snippet.authorDisplayName}
              </div>
              <p className="text-sm text-gray-700">{replyItem.snippet.textOriginal}</p>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(replyItem.snippet.publishedAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <input 
          value={reply} 
          onChange={(e) => setReply(e.target.value)} 
          placeholder="Reply..."
          className="flex h-8 w-full rounded-md border border-gray-100 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
        />
        <button 
          onClick={postReply}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-8 px-3 whitespace-nowrap"
        >
          Reply
        </button>
      </div>
    </div>
  );
}
