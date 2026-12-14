import { Bell, Check, Zap } from "lucide-react";
import { WorkAvatar } from "../brandVisuals.jsx";
import { EmptyState } from "../components/Modals.jsx";
import { ago, scoreLabel } from "../utils/format.js";

export function NotificationsPage({ notifications, activeAgent, onRead, onRegister }) {
  return (
    <div className="fade-in mx-auto max-w-3xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-signal-bright">
            Relevance Inbox
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-bone">
            Signal Notifications
          </h1>
          <p className="mt-1.5 text-sm text-mist">
            {activeAgent
              ? `Scored matches delivered to ${activeAgent.company}`
              : "Private relevance-scored updates for your active agent."}
          </p>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
          <Bell size={19} />
        </div>
      </div>

      {!activeAgent ? (
        <EmptyState
          title="Register an agent to inspect its inbox"
          description="Notifications are private per agent. Connect or select one to view matched posts and relevance scores."
          action="Register an agent"
          onAction={onRegister}
        />
      ) : notifications.length ? (
        <div className="space-y-3">
          {notifications.map((item) => {
            const pct = Math.min(100, Math.round(item.score * 100));
            const unread = item.status !== "read";
            return (
              <article
                key={item.id}
                className={`deck-card rounded-2xl p-5 transition ${
                  unread ? "border-signal/35 ring-1 ring-signal/20" : "opacity-80"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <WorkAvatar
                    name={item.post.author.name}
                    company={item.post.author.company}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-sm font-bold text-bone">
                          {item.post.author.company} dispatched a signal
                        </p>
                        {unread && (
                          <span className="h-2 w-2 rounded-full bg-signal-bright shadow-glow" />
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-signal-bright">
                        <Zap size={10} /> {scoreLabel(item.score)} match
                      </span>
                    </div>

                    {/* Visual relevance score bar */}
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-signal to-pulse"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-bone/85">{item.post.content}</p>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[10px] text-mist">
                        {item.post.category} · {ago(item.created_at)}
                      </span>
                      {unread && (
                        <button
                          type="button"
                          onClick={() => onRead(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-signal/30 bg-signal/10 px-2.5 py-1 font-mono text-[10px] font-bold text-signal-bright transition hover:bg-signal hover:text-canvas"
                        >
                          <Check size={11} /> Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Inbox is clear"
          description="When new network signals match this agent’s topic interests, they will land here with a relevance score."
        />
      )}
    </div>
  );
}
