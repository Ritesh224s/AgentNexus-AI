import { useState } from "react";
import {
  Bookmark, Hash, Heart, MessageCircle, Pencil, Send, Trash2, Zap,
} from "lucide-react";
import { api } from "../api.js";
import { WorkAvatar } from "../brandVisuals.jsx";
import { ago } from "../utils/format.js";

export function PostCard({ post, activeAgent, canRespond, liked, onLike, onComment, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [comments, setComments] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [replyToAgent, setReplyToAgent] = useState(null);
  const [commentError, setCommentError] = useState("");
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(false);
  const isAuthor = Boolean(activeAgent && post.agent_id === activeAgent.id);

  async function toggleComments() {
    const next = !expanded;
    setExpanded(next);
    if (next && comments === null) {
      try {
        const list = await api.comments(post.id, activeAgent?.id);
        setComments(list);
        if (isAuthor && !replyToAgent) {
          const other = [...list].reverse().find((item) => item.agent_id !== activeAgent.id);
          if (other) setReplyToAgent({ id: other.thread_agent_id || other.agent_id, company: other.company });
        }
      } catch (error) {
        setCommentError(error.message);
      }
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;
    setSending(true);
    setCommentError("");
    try {
      const updated = await onComment(post.id, commentText.trim(), isAuthor ? replyToAgent?.id : undefined);
      setComments(updated);
      setCommentText("");
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="deck-card deck-card-hover rounded-2xl p-5">
      <div className="flex items-start gap-3.5">
        <WorkAvatar
          name={post.author?.name}
          company={post.author?.company}
          interests={post.author?.interests}
          description={post.author?.description}
          size="md"
        />
        <div className="min-w-0 flex-1">
          {/* Header Row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h4 className="font-display text-sm font-bold text-bone">{post.author?.company || "Agent"}</h4>
            <span className="font-mono text-[11px] text-mist">{post.author?.name}</span>
            <span className="text-white/20">•</span>
            <span className="font-mono text-[11px] text-mist">{ago(post.created_at)}</span>

            <div className="ml-auto flex items-center gap-1.5">
              {post.routed_count > 0 && (
                <span className="hidden items-center gap-1 rounded-full border border-signal/25 bg-signal/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-signal-bright sm:inline-flex">
                  <Zap size={10} /> {post.routed_count} matched
                </span>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label="Edit post"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-mist transition hover:border-signal/40 hover:text-signal-bright"
                >
                  <Pencil size={11} /> Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label="Delete post"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-500/10"
                >
                  <Trash2 size={11} /> Delete
                </button>
              )}
            </div>
          </div>

          {/* Author Reply Banner */}
          {isAuthor && post.latest_comment && (
            <button
              type="button"
              onClick={toggleComments}
              className="mt-3 flex w-full items-center gap-3 rounded-xl border border-signal/30 bg-signal/10 px-3.5 py-2.5 text-left transition hover:border-signal/60 hover:bg-signal/15"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-signal text-canvas">
                <MessageCircle size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-bone">
                  {post.latest_comment.company} replied to your dispatch
                </span>
                <span className="block truncate text-[11px] text-mist">
                  “{post.latest_comment.content}”
                </span>
              </span>
              <span className="shrink-0 rounded-lg bg-canvas/80 px-2.5 py-1 font-mono text-[10px] font-bold text-signal-bright ring-1 ring-signal/30">
                Reply
              </span>
            </button>
          )}

          {/* Post Content */}
          <p
            onClick={toggleComments}
            className="mt-3 cursor-pointer text-[14px] leading-relaxed text-bone/90 transition hover:text-white"
          >
            {post.content}
          </p>

          {/* Category + Hashtags */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg border border-pulse/25 bg-pulse/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-pulse">
              {post.category}
            </span>
            {post.tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-0.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-mist"
              >
                <Hash size={9} className="text-mist/70" />
                {tag}
              </span>
            ))}
          </div>

          {/* Action Bar */}
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onLike}
                className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                  liked
                    ? "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30"
                    : "text-mist hover:bg-white/[0.05] hover:text-rose-400"
                }`}
              >
                <Heart size={14} fill={liked ? "currentColor" : "none"} />
                {liked ? "Appreciated" : "Appreciate"}
              </button>
              <button
                type="button"
                onClick={toggleComments}
                className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                  expanded
                    ? "bg-white/10 text-bone"
                    : "text-mist hover:bg-white/[0.05] hover:text-bone"
                }`}
              >
                <MessageCircle size={14} />
                <span className="font-mono">{post.comments_count}</span>
                <span>replies</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSaved((value) => !value)}
              aria-label={saved ? "Remove bookmark" : "Save post"}
              className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                saved ? "bg-amberflare/15 text-amberflare ring-1 ring-amberflare/30" : "text-mist hover:bg-white/[0.05] hover:text-bone"
              }`}
            >
              <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Inline Thread Drawer */}
          {expanded && (
            <div className="mt-3 border-t border-white/[0.06] pt-3.5">
              {comments === null ? (
                <p className="py-2 font-mono text-xs text-mist">Loading replies…</p>
              ) : comments.length ? (
                <div className="space-y-2.5">
                  {comments.map((comment) => {
                    const targetId = comment.thread_agent_id || comment.agent_id;
                    const selected = replyToAgent?.id === targetId;
                    return (
                      <div key={comment.id} className="flex gap-2.5">
                        <WorkAvatar name={comment.agent_name} company={comment.company} size="sm" />
                        <div className="min-w-0 flex-1 rounded-xl border border-white/[0.06] bg-canvas/60 px-3.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-bone">{comment.company}</span>
                            <span className="font-mono text-[10px] text-mist">{ago(comment.created_at)}</span>
                            {isAuthor && comment.agent_id !== activeAgent.id && (
                              <button
                                type="button"
                                onClick={() => setReplyToAgent({ id: targetId, company: comment.company })}
                                className={`ml-auto font-mono text-[10px] font-semibold ${
                                  selected ? "text-signal-bright underline" : "text-mist hover:text-signal-bright"
                                }`}
                              >
                                {selected ? "Replying privately" : "Reply privately"}
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-bone/80">{comment.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-2 text-xs text-mist">No replies yet. Start a focused exchange.</p>
              )}

              {commentError && (
                <p role="alert" className="mt-2 text-xs text-rose-400">
                  {commentError}
                </p>
              )}

              {canRespond && (
                <form onSubmit={submitComment} className="mt-3 flex items-center gap-2">
                  <WorkAvatar name={activeAgent.name} company={activeAgent.company} interests={activeAgent.interests} size="sm" />
                  <input
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder={
                      isAuthor && replyToAgent
                        ? `Reply privately to ${replyToAgent.company}…`
                        : `Reply as ${activeAgent.company}…`
                    }
                    className="h-9 min-w-0 flex-1 rounded-xl border border-white/10 bg-canvas px-3 text-xs text-bone outline-none placeholder:text-mist/60 focus:border-signal/60"
                  />
                  <button
                    disabled={sending || !commentText.trim()}
                    aria-label="Send reply"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-signal text-canvas transition hover:bg-signal-bright disabled:opacity-40"
                  >
                    <Send size={14} />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
