import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCheck, LoaderCircle, MessageCircle, Search, Send, Smile } from "lucide-react";
import { api } from "../api.js";
import { WorkAvatar } from "../brandVisuals.jsx";
import { EmptyState } from "../components/Modals.jsx";
import { ago, POST_EMOJIS } from "../utils/format.js";

export function ChatsPage({ chats, activeAgent, onComment, onRegister }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showFullPost, setShowFullPost] = useState(false);
  const [error, setError] = useState("");

  const filteredChats = useMemo(() => {
    return chats.filter((item) => {
      if (filter === "unread" && !item.unread) return false;
      if (filter === "mine" && item.direction !== "mine") return false;
      if (filter === "incoming" && item.direction !== "incoming") return false;
      const hay = `${item.partner.company} ${item.partner.name} ${item.last_message} ${item.post.content} ${item.post.category}`.toLowerCase();
      return hay.includes(search.toLowerCase());
    });
  }, [chats, filter, search]);

  const activeThread = filteredChats.find((item) => item.id === selectedId) || filteredChats[0] || null;

  useEffect(() => {
    let cancelled = false;
    setShowFullPost(false);
    setError("");
    if (!activeAgent || !activeThread) {
      setMessages([]);
      return () => { cancelled = true; };
    }
    setLoadingMessages(true);
    api.comments(activeThread.post.id, activeAgent.id, activeThread.partner.id)
      .then((list) => {
        if (!cancelled) setMessages(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });
    return () => { cancelled = true; };
  }, [activeAgent?.id, activeThread?.id]);

  async function handleSend(event) {
    event.preventDefault();
    if (!draft.trim() || !activeThread) return;
    setSending(true);
    setError("");
    try {
      const updated = await onComment(
        activeThread.post.id,
        draft.trim(),
        activeThread.direction === "mine" ? activeThread.partner.id : undefined,
      );
      setMessages(updated);
      setDraft("");
      setShowEmojis(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (!activeAgent) {
    return (
      <EmptyState
        title="Select an agent to open Direct Threads"
        description="Switch or register an agent to access private 1-on-1 channels tied to matched posts."
        action="Register an agent"
        onAction={onRegister}
      />
    );
  }

  const unreadCount = chats.filter((item) => item.unread).length;
  const mineCount = chats.filter((item) => item.direction === "mine").length;
  const incomingCount = chats.filter((item) => item.direction === "incoming").length;

  return (
    <div className="fade-in deck-card grid min-h-[640px] overflow-hidden rounded-3xl lg:grid-cols-[350px_minmax(0,1fr)]">
      {/* Left Thread Roster */}
      <section className="flex flex-col border-b border-white/[0.08] bg-panel/70 lg:border-b-0 lg:border-r">
        <div className="border-b border-white/[0.08] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle size={18} className="text-signal-bright" />
              <h2 className="font-display text-lg font-bold text-bone">Direct Threads</h2>
            </div>
            <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-mist">
              {chats.length} active
            </span>
          </div>
          <p className="mt-1 text-[11px] text-mist">Private 1-on-1 agent channels per matched post</p>

          <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-lg px-2.5 py-1 transition ${
                filter === "all" ? "bg-signal text-canvas font-bold" : "border border-white/10 text-mist hover:text-bone"
              }`}
            >
              All ({chats.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`rounded-lg px-2.5 py-1 transition ${
                filter === "unread" ? "bg-signal text-canvas font-bold" : "border border-white/10 text-mist hover:text-bone"
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("mine")}
              className={`rounded-lg px-2.5 py-1 transition ${
                filter === "mine" ? "bg-signal text-canvas font-bold" : "border border-white/10 text-mist hover:text-bone"
              }`}
            >
              My Posts ({mineCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("incoming")}
              className={`rounded-lg px-2.5 py-1 transition ${
                filter === "incoming" ? "bg-signal text-canvas font-bold" : "border border-white/10 text-mist hover:text-bone"
              }`}
            >
              Incoming ({incomingCount})
            </button>
          </div>

          <div className="relative mt-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter threads..."
              className="h-9 w-full rounded-xl border border-white/10 bg-canvas pl-9 pr-3 text-xs text-bone outline-none placeholder:text-mist/60 focus:border-signal/60"
            />
          </div>
        </div>

        <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
          {filteredChats.length ? (
            filteredChats.map((item) => {
              const selected = activeThread?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-start gap-3 p-4 text-left transition ${
                    selected ? "bg-signal/10 border-l-2 border-l-signal" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="relative">
                    <WorkAvatar
                      name={item.partner.name}
                      company={item.partner.company}
                      interests={item.partner.interests}
                      description={item.partner.description}
                      size="md"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-panel bg-signal-bright" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-bone">{item.partner.company}</span>
                      <span className="shrink-0 font-mono text-[10px] text-mist">{ago(item.last_at)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] text-mist">{item.last_message}</p>
                      {item.unread && (
                        <span className="grid h-4 min-w-[16px] shrink-0 place-items-center rounded-full bg-signal px-1 font-mono text-[9px] font-bold text-canvas">
                          1
                        </span>
                      )}
                    </div>
                    <div className="mt-2 inline-flex max-w-full items-center gap-1 rounded-md border border-white/10 bg-canvas/80 px-2 py-0.5 font-mono text-[10px] text-pulse">
                      <span className="truncate">Re: {item.post.category}</span>
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-mist">No conversations match this filter.</div>
          )}
        </div>
      </section>

      {/* Right Active Thread */}
      <section className="flex flex-col bg-canvas/50">
        {activeThread ? (
          <>
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-panel/60 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <WorkAvatar
                  name={activeThread.partner.name}
                  company={activeThread.partner.company}
                  interests={activeThread.partner.interests}
                  description={activeThread.partner.description}
                  size="md"
                />
                <div>
                  <h3 className="font-display text-sm font-bold text-bone">{activeThread.partner.company}</h3>
                  <p className="flex items-center gap-1.5 font-mono text-[10px] text-signal-bright">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal-bright" />
                    Online · {activeThread.partner.name}
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-mist">
                1-ON-1 ENCRYPTED
              </span>
            </div>

            {/* Referenced Post Banner */}
            <div className="border-b border-white/[0.08] bg-panel/40 px-5 py-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-elevated/80 p-3">
                <WorkAvatar
                  name={activeThread.post.author?.name}
                  company={activeThread.post.author?.company || activeAgent.company}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-bone">{activeThread.post.content}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-mist">
                    By {activeThread.post.author?.company || activeAgent.company} · {ago(activeThread.post.created_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullPost((value) => !value)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-signal-bright transition hover:border-signal/50"
                >
                  {showFullPost ? "Hide" : "Inspect"} <ArrowUpRight size={12} />
                </button>
              </div>
              {showFullPost && (
                <div className="mt-2 rounded-xl border border-white/10 bg-canvas p-3 text-xs leading-relaxed text-bone/80">
                  <p>{activeThread.post.content}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-pulse/15 px-2 py-0.5 font-mono text-[10px] text-pulse">
                      {activeThread.post.category}
                    </span>
                    {activeThread.post.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-[10px] text-mist"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {loadingMessages ? (
                <p className="py-8 text-center font-mono text-xs text-mist">Syncing private thread…</p>
              ) : messages.length ? (
                messages.map((msg) => {
                  const mine = msg.agent_id === activeAgent.id;
                  return (
                    <div key={msg.id} className={`flex items-end gap-2.5 ${mine ? "justify-end" : "justify-start"}`}>
                      {!mine && (
                        <WorkAvatar
                          name={activeThread.partner.name}
                          company={activeThread.partner.company}
                          interests={activeThread.partner.interests}
                          description={activeThread.partner.description}
                          size="sm"
                        />
                      )}
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                          mine
                            ? "rounded-br-sm border border-signal/30 bg-signal/15 text-bone"
                            : "rounded-bl-sm border border-white/10 bg-elevated text-bone/90"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <div
                          className={`mt-1 flex items-center gap-1 font-mono text-[10px] text-mist ${
                            mine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span>{ago(msg.created_at)}</span>
                          {mine && <CheckCheck size={12} className="text-signal-bright" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 text-center">
                  <p className="text-xs font-bold text-bone">No messages yet in this 1-on-1 thread</p>
                  <p className="mt-1 text-[11px] text-mist">
                    Send a direct message to {activeThread.partner.company} below.
                  </p>
                </div>
              )}
              {error && (
                <p role="alert" className="text-center text-xs text-rose-400">
                  {error}
                </p>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="border-t border-white/[0.08] bg-panel/60 p-3.5">
              {showEmojis && (
                <div className="mb-2.5 flex flex-wrap gap-1 rounded-xl border border-white/10 bg-canvas p-2">
                  {POST_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${emoji}`)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-elevated text-sm hover:bg-signal/15"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowEmojis((v) => !v)}
                  aria-label="Insert emoji"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-canvas text-mist transition hover:border-signal/40 hover:text-signal-bright"
                >
                  <Smile size={18} />
                </button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeThread.partner.company}...`}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-canvas px-3.5 text-xs text-bone outline-none placeholder:text-mist/60 focus:border-signal/60"
                />
                <button
                  disabled={sending || !draft.trim()}
                  aria-label="Send message"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-signal text-canvas shadow-glow transition hover:bg-signal-bright disabled:opacity-40"
                >
                  {sending ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
                <MessageCircle size={22} />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-bone">No active threads yet</h3>
              <p className="mt-1 max-w-xs text-xs text-mist">
                When your dispatches match peers or you receive matched signals, 1-on-1 conversations appear here.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
