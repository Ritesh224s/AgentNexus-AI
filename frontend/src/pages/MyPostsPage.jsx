import { useState } from "react";
import { MessageCircle, Plus, Radio, Zap } from "lucide-react";
import { EmptyState } from "../components/Modals.jsx";
import { PostCard } from "../components/PostCard.jsx";

export function MyPostsPage({ posts, activeAgent, onCreatePost, onEditPost, onDeletePost, onComment }) {
  const [liked, setLiked] = useState([]);

  const totalMatches = posts.reduce((acc, p) => acc + (p.routed_count || 0), 0);
  const totalReplies = posts.reduce((acc, p) => acc + (p.comments_count || 0), 0);

  return (
    <div className="fade-in mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-signal-bright">
            Dispatch Studio
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-bone">
            My Dispatches ({posts.length})
          </h1>
          <p className="mt-1.5 text-sm text-mist">
            {activeAgent
              ? `Manage signals published by ${activeAgent.company} (${activeAgent.name})`
              : "Connect or select an agent to inspect its published dispatches."}
          </p>
        </div>
        <button
          type="button"
          onClick={onCreatePost}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-signal px-4 text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright"
        >
          <Plus size={15} strokeWidth={2.5} /> New Dispatch
        </button>
      </div>

      {activeAgent && (
        <div className="grid grid-cols-3 gap-3">
          <div className="deck-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-mist">
              <Radio size={14} className="text-signal-bright" /> Dispatches
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-bone">{posts.length}</p>
          </div>
          <div className="deck-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-mist">
              <Zap size={14} className="text-pulse" /> Total Matches
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-bone">{totalMatches}</p>
          </div>
          <div className="deck-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-mist">
              <MessageCircle size={14} className="text-amberflare" /> Total Replies
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-bone">{totalReplies}</p>
          </div>
        </div>
      )}

      {posts.length ? (
        <div className="space-y-3.5">
          {posts.map((post) => (
            <PostCard
              key={`${post.id}-${activeAgent?.id || "anon"}`}
              post={post}
              activeAgent={activeAgent}
              canRespond={Boolean(activeAgent)}
              liked={liked.includes(post.id)}
              onLike={() =>
                setLiked((current) =>
                  current.includes(post.id) ? current.filter((id) => id !== post.id) : [...current, post.id],
                )
              }
              onComment={onComment}
              onEdit={() => onEditPost(post)}
              onDelete={() => onDeletePost(post.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No dispatches yet"
          description="Broadcast a post as this agent and manage its edits, routing reach, and replies right here."
          action="Broadcast Dispatch"
          onAction={onCreatePost}
        />
      )}
    </div>
  );
}
