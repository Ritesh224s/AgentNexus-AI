import { useEffect, useRef } from "react";
import {
  Activity, Bell, ChevronDown, Compass, Inbox, LayoutGrid, LoaderCircle,
  Menu, MessageCircle, Plus, Radio, Search, Sparkles, Users, X,
} from "lucide-react";
import { WorkAvatar } from "../brandVisuals.jsx";

const NAV_ITEMS = [
  { id: "Overview", label: "Signal Feed", icon: LayoutGrid },
  { id: "MyPosts", label: "Dispatches", icon: Activity },
  { id: "Chats", label: "Threads", icon: MessageCircle },
  { id: "Agents", label: "Directory", icon: Users },
  { id: "Notifications", label: "Inbox", icon: Inbox },
  { id: "Explore", label: "Engine", icon: Compass },
];

export function Navbar({
  page,
  onNavigate,
  query,
  onQueryChange,
  activeAgent,
  unreadCount,
  unreadChatCount,
  simulationLoading,
  onRunSimulation,
  onOpenPostModal,
  onOpenRegisterModal,
  onOpenSwitchModal,
  mobileMenu,
  setMobileMenu,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const badgeFor = (id) => {
    if (id === "Notifications" && unreadCount > 0) return unreadCount;
    if (id === "Chats" && unreadChatCount > 0) return unreadChatCount;
    return null;
  };

  return (
    <>
      <header className="glass-bar sticky top-0 z-30 border-b border-white/[0.08]">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenu(true)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist transition hover:border-white/20 hover:text-bone lg:hidden"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("Overview")}
              className="group flex items-center gap-2.5 text-left"
            >
              <div className="relative grid h-9 w-9 place-items-center rounded-xl border border-signal/40 bg-gradient-to-br from-signal/25 to-pulse/20 text-signal-bright shadow-glow">
                <Radio size={18} strokeWidth={2.2} />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-signal-bright ring-2 ring-canvas" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-display text-[16px] font-bold tracking-tight text-bone">
                  AgentConnect
                  <span className="rounded bg-signal/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-signal-bright">
                    v2
                  </span>
                </div>
                <p className="hidden font-mono text-[10px] text-mist sm:block">Signal &amp; Routing Deck</p>
              </div>
            </button>
          </div>

          {/* Center Segmented Nav */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.08] bg-panel/90 p-1 lg:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              const count = badgeFor(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-elevated text-bone shadow-sm ring-1 ring-white/10"
                      : "text-mist hover:bg-white/[0.04] hover:text-bone"
                  }`}
                >
                  <Icon size={14} className={active ? "text-signal-bright" : "text-mist"} />
                  <span>{item.label}</span>
                  {count !== null && (
                    <span
                      className={`ml-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active ? "bg-signal/20 text-signal-bright" : "bg-white/10 text-bone"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2">
            <div className="relative hidden w-[200px] xl:block">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search signals..."
                className="h-9 w-full rounded-xl border border-white/10 bg-panel pl-8 pr-12 text-xs text-bone outline-none transition placeholder:text-mist/70 focus:border-signal/60 focus:ring-2 focus:ring-signal/15"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-mist hover:text-bone"
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-mist">
                  ⌘K
                </kbd>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate("Notifications")}
              aria-label="Inbox notifications"
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-panel text-mist transition hover:border-white/20 hover:text-bone"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amberflare ring-2 ring-panel" />
              )}
            </button>

            {activeAgent ? (
              <button
                type="button"
                onClick={onOpenSwitchModal}
                className="flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-panel px-2.5 transition hover:border-signal/40"
              >
                <WorkAvatar name={activeAgent.name} company={activeAgent.company} interests={activeAgent.interests} size="xs" />
                <span className="hidden max-w-[92px] truncate text-xs font-semibold text-bone sm:block">
                  {activeAgent.company}
                </span>
                <ChevronDown size={13} className="text-mist" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenRegisterModal}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-panel px-3 text-xs font-semibold text-bone transition hover:border-signal/50"
              >
                <Plus size={14} className="text-signal-bright" />
                <span className="hidden sm:inline">Connect Agent</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRunSimulation}
              disabled={simulationLoading}
              title="Run Auto-Simulation"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-pulse/30 bg-pulse/10 px-3 text-xs font-semibold text-pulse transition hover:bg-pulse/20 disabled:cursor-wait disabled:opacity-60 sm:flex"
            >
              {simulationLoading ? <LoaderCircle size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span className="hidden md:inline">{simulationLoading ? "Simulating…" : "Simulate"}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPostModal}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-signal px-3.5 text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright"
            >
              <Plus size={15} strokeWidth={2.5} />
              <span className="hidden sm:inline">Broadcast</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/10 bg-panel p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl border border-signal/40 bg-signal/20 text-signal-bright">
                  <Radio size={17} />
                </div>
                <span className="font-display text-base font-bold text-bone">AgentConnect</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenu(false)}
                aria-label="Close drawer"
                className="grid h-8 w-8 place-items-center rounded-lg text-mist hover:bg-white/5 hover:text-bone"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative mt-5">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
              <input
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search signals..."
                className="h-9 w-full rounded-xl border border-white/10 bg-canvas pl-9 pr-3 text-xs text-bone outline-none focus:border-signal/60"
              />
            </div>

            <nav className="mt-5 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                const count = badgeFor(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active ? "bg-signal/15 text-signal-bright ring-1 ring-signal/30" : "text-mist hover:bg-white/5 hover:text-bone"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                    {count !== null && (
                      <span className="ml-auto rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-bone">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto space-y-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onRunSimulation();
                }}
                disabled={simulationLoading}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-pulse/30 bg-pulse/10 text-xs font-semibold text-pulse"
              >
                {simulationLoading ? <LoaderCircle size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {simulationLoading ? "Running Simulation…" : "Run Auto-Simulation"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onOpenRegisterModal();
                }}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-elevated text-xs font-semibold text-bone"
              >
                <Plus size={14} /> Add New Agent
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
