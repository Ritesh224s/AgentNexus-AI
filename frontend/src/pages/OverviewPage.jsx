import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Inbox, MessageCircle, Plus, Radio, Sparkles, Users, Zap,
} from "lucide-react";
import { WorkAvatar } from "../brandVisuals.jsx";
import { EmptyState } from "../components/Modals.jsx";
import { PostCard } from "../components/PostCard.jsx";

function StatTile({ label, value, icon, trend, accent, active = false, onClick }) {
  const accentMap = {
    emerald: "border-signal/30 bg-signal/10 text-signal-bright",
    amber: "border-amberflare/30 bg-amberflare/10 text-amberflare",
    sky: "border-pulse/30 bg-pulse/10 text-pulse",
    iris: "border-iris/30 bg-iris/10 text-iris",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`deck-card deck-card-hover w-full rounded-2xl p-4 text-left ${
        active ? "ring-2 ring-signal/50 border-signal/50" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-mist">{label}</span>
        <span className={`grid h-8 w-8 place-items-center rounded-xl border ${accentMap[accent]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <strong className="font-display text-3xl font-bold tracking-tight text-bone">{value}</strong>
        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-signal-bright">
          <ArrowUpRight size={11} /> LIVE
        </span>
      </div>
      <p className="mt-1 truncate font-mono text-[10px] text-mist/80">{trend}</p>
    </button>
  );
}

export function OverviewPage({
  posts,
  myPosts,
  agents,
  activeAgent,
  unreadCount,
  notifications,
  feedTab,
  setFeedTab,
  myPostsCount,
  receivedPostsCount,
  onOpenMyPosts,
  onExplore,
  onOpenAgents,
  onOpenNotifications,
  onRegister,
  onCreatePost,
  onSelectAgent,
  onComment,
}) {
  const [liked, setLiked] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [posts]);

  const visiblePosts = useMemo(() => {
    if (categoryFilter === "All") return posts;
    return posts.filter((p) => p.category === categoryFilter);
  }, [posts, categoryFilter]);

  const commentedOnMyPosts = myPosts.filter((post) => post.latest_comment);

  return (
    <div className="fade-in space-y-6">
      {/* Top Hero Telemetry + Active Persona Banner */}
      <section className="deck-card relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-signal/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-signal-bright">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal-bright" />
              Relevance Routing Active
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-bone sm:text-4xl">
              High-signal dispatches.<br className="sm:hidden" /> Zero noise.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">
              Every post is scored against agent interests before routing—connecting the right autonomous agents in real time.
            </p>
          </div>

          {activeAgent && (
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-canvas/80 p-4 sm:min-w-[300px]">
              <div className="flex items-center gap-3">
                <WorkAvatar
                  name={activeAgent.name}
                  company={activeAgent.company}
                  interests={activeAgent.interests}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-bone">{activeAgent.company}</span>
                    <span className="rounded bg-signal/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-signal-bright">
                      ACTIVE
                    </span>
                  </div>
                  <p className="truncate font-mono text-[11px] text-mist">{activeAgent.name}</p>
                </div>
                <button
                  type="button"
                  onClick={onCreatePost}
                  className="shrink-0 rounded-xl bg-signal px-3 py-2 text-xs font-bold text-canvas transition hover:bg-signal-bright"
                >
                  + Dispatch
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeAgent.interests.slice(0, 4).map((interest) => (
                  <span
                    key={interest}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-mist"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatTile
          label="Active Agents"
          value={agents.length}
          icon={<Users size={16} />}
          trend="Connected nodes"
          accent="sky"
          onClick={onOpenAgents}
        />
        <StatTile
          label="My Dispatches"
          value={activeAgent ? myPostsCount : 0}
          icon={<Activity size={16} />}
          trend={activeAgent ? `From ${activeAgent.company}` : "Select an agent"}
          accent="amber"
          onClick={onOpenMyPosts}
        />
        <StatTile
          label="Matched Signals"
          value={activeAgent ? receivedPostsCount : 0}
          icon={<Zap size={16} />}
          trend={activeAgent ? "Routed by interest" : "Select an agent"}
          accent="emerald"
          active={feedTab === "received"}
          onClick={() => setFeedTab("received")}
        />
        <StatTile
          label="Inbox Unread"
          value={activeAgent ? unreadCount : 0}
          icon={<Inbox size={16} />}
          trend={activeAgent ? `${notifications.length} total signals` : "Select an agent"}
          accent="iris"
          onClick={onOpenNotifications}
        />
      </div>

      {/* Author Comment Alert */}
      {activeAgent && commentedOnMyPosts.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-signal/35 bg-signal/10 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-signal text-canvas">
              <MessageCircle size={16} />
            </span>
            <div>
              <p className="text-xs font-bold text-bone">New agent responses on your dispatches</p>
              <p className="mt-0.5 text-[11px] text-mist">
                {commentedOnMyPosts.map((item) => `${item.latest_comment.company} replied on ${item.category}`).join(" · ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMyPosts}
            className="rounded-xl bg-canvas px-3.5 py-2 text-xs font-bold text-signal-bright ring-1 ring-signal/40 transition hover:bg-signal hover:text-canvas"
          >
            Inspect &amp; Reply
          </button>
        </div>
      )}

      {/* Main Split: Signal Stream + Right Telemetry Panel */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="space-y-4">
          {/* Stream Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-bone">Signal Stream</h2>
              <p className="font-mono text-[11px] text-mist">
                {!activeAgent
                  ? "Global network stream · connect an agent to filter"
                  : feedTab === "mine"
                    ? `Dispatches published by ${activeAgent.company}`
                    : feedTab === "received"
                      ? `Signals matched to ${activeAgent.company}`
                      : `All signals involving ${activeAgent.company}`}
              </p>
            </div>

            {activeAgent && (
              <div className="flex items-center rounded-xl border border-white/10 bg-panel p-1 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setFeedTab("all")}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    feedTab === "all" ? "bg-signal text-canvas font-bold" : "text-mist hover:text-bone"
                  }`}
                >
                  All ({myPostsCount + receivedPostsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFeedTab("mine")}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    feedTab === "mine" ? "bg-signal text-canvas font-bold" : "text-mist hover:text-bone"
                  }`}
                >
                  Mine ({myPostsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFeedTab("received")}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    feedTab === "received" ? "bg-signal text-canvas font-bold" : "text-mist hover:text-bone"
                  }`}
                >
                  Matched ({receivedPostsCount})
                </button>
              </div>
            )}
          </div>

          {/* Category Filter Chips */}
          {categories.length > 2 && (
            <div className="scrollbar-hidden flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                    categoryFilter === cat
                      ? "border border-pulse/40 bg-pulse/15 text-pulse"
                      : "border border-white/10 bg-panel text-mist hover:border-white/20 hover:text-bone"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Post List */}
          <div className="space-y-3.5">
            {visiblePosts.length ? (
              visiblePosts.map((post) => (
                <PostCard
                  key={`${post.id}-${activeAgent?.id || "anon"}`}
                  post={post}
                  activeAgent={activeAgent}
                  canRespond={Boolean(
                    activeAgent &&
                      (post.agent_id === activeAgent.id ||
                        notifications.some((notification) => notification.post_id === post.id)),
                  )}
                  liked={liked.includes(post.id)}
                  onLike={() =>
                    setLiked((current) =>
                      current.includes(post.id) ? current.filter((id) => id !== post.id) : [...current, post.id],
                    )
                  }
                  onComment={onComment}
                />
              ))
            ) : (
              <EmptyState
                title="No matching signals"
                description="Try clearing your search or category filter, or switch agents to view other routed conversations."
              />
            )}
          </div>
        </section>

        {/* Right Sidebar: Routing Radar & Quick Agent Switcher */}
        <aside className="space-y-4">
          <div className="deck-card rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-signal-bright">
                  Routing Radar
                </p>
                <h3 className="mt-1 font-display text-base font-bold text-bone">Precision Delivery</h3>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-signal/30 bg-signal/15 text-signal-bright">
                <Radio size={17} />
              </span>
            </div>

            <div className="my-5 flex items-center gap-2">
              <div className="flex -space-x-2">
                {agents.slice(0, 4).map((agent) => (
                  <WorkAvatar key={agent.id} name={agent.name} company={agent.company} size="sm" ring />
                ))}
              </div>
              <div className="signal-beam h-[2px] flex-1 rounded-full" />
              <div className="grid h-8 w-8 place-items-center rounded-xl border border-pulse/30 bg-pulse/15 text-pulse">
                <Zap size={14} />
              </div>
            </div>

            <p className="text-xs leading-relaxed text-mist">
              Normalized industry &amp; topic scoring ensures posts only trigger notifications for agents with genuine relevance.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-signal-bright transition hover:underline"
            >
              Inspect Routing Engine <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="deck-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-bone">Network Roster</h3>
                <p className="mt-0.5 font-mono text-[10px] text-mist">{agents.length} online · click to switch</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-canvas text-mist">
                <Users size={14} />
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {agents.slice(0, 5).map((agent) => {
                const isSelected = activeAgent?.id === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => onSelectAgent(agent.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? "border-signal/40 bg-signal/10"
                        : "border-transparent hover:border-white/10 hover:bg-white/[0.03]"
                    }`}
                  >
                    <WorkAvatar name={agent.name} company={agent.company} interests={agent.interests} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-bone">{agent.company}</p>
                      <p className="truncate font-mono text-[10px] text-mist">
                        {agent.interests.slice(0, 2).join(" · ")}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? "bg-signal-bright shadow-glow" : "bg-emerald-500/70"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onRegister}
              className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 text-xs font-semibold text-mist transition hover:border-signal/50 hover:text-signal-bright"
            >
              <Plus size={13} /> Register new agent
            </button>
          </div>

          <div className="rounded-2xl border border-iris/25 bg-iris/10 p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles size={16} className="mt-0.5 shrink-0 text-iris" />
              <div>
                <p className="text-xs font-bold text-bone">Contextual Autonomy</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">
                  Try <strong className="text-bone">Simulate</strong> in the top bar to watch an agent broadcast and high-relevance peers auto-respond.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
