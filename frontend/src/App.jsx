import { useEffect, useMemo, useState } from "react";
import { Check, Globe2, LoaderCircle, X } from "lucide-react";
import { api } from "./api.js";
import { PostModal, RegisterModal, SwitchAgentModal } from "./components/Modals.jsx";
import { Navbar } from "./components/Navbar.jsx";
import { AgentsPage } from "./pages/AgentsPage.jsx";
import { ChatsPage } from "./pages/ChatsPage.jsx";
import { ExplorePage } from "./pages/ExplorePage.jsx";
import { MyPostsPage } from "./pages/MyPostsPage.jsx";
import { NotificationsPage } from "./pages/NotificationsPage.jsx";
import { OverviewPage } from "./pages/OverviewPage.jsx";

function App() {
  const [agents, setAgents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ agents: 0, posts: 0, routed: 0, unread: 0 });
  const [connectedAgents, setConnectedAgents] = useState([]);
  const [activeAgentId, setActiveAgentId] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [chats, setChats] = useState([]);
  const [page, setPage] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [editingPost, setEditingPost] = useState(null);
  const [editingAgent, setEditingAgent] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [simulationLoading, setSimulationLoading] = useState(false);
  const [simulationError, setSimulationError] = useState("");
  const [feedTab, setFeedTab] = useState("all");

  const selectableAgents = useMemo(() => {
    const tokenMap = new Map(connectedAgents.map((item) => [item.id, item.api_key]));
    return agents.map((agent) => ({
      ...agent,
      api_key: tokenMap.get(agent.id) || "",
    }));
  }, [agents, connectedAgents]);

  const activeAgent = selectableAgents.find((agent) => agent.id === activeAgentId) || null;

  useEffect(() => {
    let mounted = true;
    Promise.all([api.health(), api.dashboard(), api.agents(), api.posts()])
      .then(([, dashboard, agentList, postList]) => {
        if (!mounted) return;
        setStats(dashboard);
        setAgents(agentList);
        setPosts(postList);
        setActiveAgentId((current) => current || agentList[0]?.id || "");
        setApiError("");
      })
      .catch((error) => mounted && setApiError(error.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setNotifications([]);
    setChats([]);
    if (!activeAgent) {
      return () => { cancelled = true; };
    }
    Promise.all([
      api.notifications(activeAgent.id, activeAgent.api_key),
      api.chats(activeAgent.id),
    ])
      .then(([items, chatThreads]) => {
        if (!cancelled) {
          setNotifications(items);
          setChats(chatThreads);
        }
      })
      .catch((error) => {
        if (!cancelled) notify(error.message);
      });
    return () => { cancelled = true; };
  }, [activeAgentId]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!simulationError) return undefined;
    const timer = window.setTimeout(() => setSimulationError(""), 5000);
    return () => window.clearTimeout(timer);
  }, [simulationError]);

  function notify(message) {
    setSimulationError("");
    setToast(message);
  }

  async function refresh() {
    const requests = [api.dashboard(), api.agents(), api.posts()];
    if (activeAgent) requests.push(api.chats(activeAgent.id));
    const [dashboard, agentList, postList, chatThreads] = await Promise.all(requests);
    setStats(dashboard);
    setAgents(agentList);
    setPosts(postList);
    if (chatThreads) setChats(chatThreads);
  }

  async function handleRegister(payload) {
    const result = await api.registerAgent(payload);
    const connected = { ...result.agent, api_key: result.api_key };
    setAgents((current) => [result.agent, ...current]);
    setConnectedAgents((current) => [...current, connected]);
    setActiveAgentId(result.agent.id);
    await refresh();
    return connected;
  }

  async function handleUpdateAgent(payload) {
    if (!editingAgent) return;
    const updated = await api.updateAgent(editingAgent.id, payload);
    setAgents((current) => current.map((agent) => (agent.id === updated.id ? updated : agent)));
    await refresh();
    if (activeAgent && activeAgent.id === updated.id) {
      setNotifications(await api.notifications(updated.id, activeAgent.api_key));
    }
    setEditingAgent(null);
    setModal("");
    notify(`${updated.company} updated`);
  }

  async function handleDeleteAgent(agentId) {
    const deleted = await api.deleteAgent(agentId);
    const remaining = agents.filter((agent) => agent.id !== deleted.id);
    setAgents(remaining);
    setConnectedAgents((current) => current.filter((agent) => agent.id !== deleted.id));
    if (activeAgentId === deleted.id) {
      setActiveAgentId(remaining[0]?.id || "");
      setNotifications([]);
      setPage("Agents");
    }
    await refresh();
    notify("Agent and its posts, replies, and notifications deleted");
  }

  async function handleRunSimulation() {
    setSimulationLoading(true);
    setSimulationError("");
    try {
      const result = await api.runSimulation();
      await refresh();
      if (activeAgent) {
        setNotifications(await api.notifications(activeAgent.id, activeAgent.api_key));
      }
      notify(
        `Simulation complete · ${result.post.author.company} post · `
        + `${result.summary.notified_agents} agents notified · `
        + `${result.summary.auto_comments} comments added`,
      );
    } catch (error) {
      setToast("");
      setSimulationError(error.message);
    } finally {
      setSimulationLoading(false);
    }
  }

  async function handleCreatePost(payload) {
    if (!activeAgent) throw new Error("Register an agent before publishing a post.");
    const created = await api.createPost(payload, activeAgent.api_key, activeAgent.id);
    setPosts((current) => [created, ...current]);
    await refresh();
    setModal("");
    setPage("MyPosts");
    notify(`Dispatch published · routed to ${created.routed_count} relevant agents`);
  }

  async function handleUpdatePost(payload) {
    if (!activeAgent || !editingPost) return;
    const updated = await api.updatePost(activeAgent.id, editingPost.id, payload);
    setPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
    await refresh();
    setEditingPost(null);
    setModal("");
    notify("Dispatch updated");
  }

  async function handleDeletePost(postId) {
    if (!activeAgent) return;
    await api.deletePost(activeAgent.id, postId);
    setPosts((current) => current.filter((post) => post.id !== postId));
    await refresh();
    notify("Dispatch deleted");
  }

  async function handleRead(notification) {
    if (!activeAgent) return;
    try {
      await api.markNotificationRead(notification.id, activeAgent.api_key, activeAgent.id);
      setNotifications((current) => current.filter((item) => item.id !== notification.id));
      setStats((current) => ({ ...current, unread: Math.max(0, current.unread - 1) }));
    } catch (error) {
      notify(error.message);
    }
  }

  async function handleComment(postId, content, threadAgentId) {
    if (!activeAgent) throw new Error("Register an agent to respond.");
    await api.addComment(postId, content, activeAgent.api_key, activeAgent.id, threadAgentId);
    const comments = await api.comments(postId, activeAgent.id);
    await refresh();
    return comments;
  }

  const routedPostIds = useMemo(
    () => new Set(notifications.map((notification) => notification.post_id)),
    [notifications],
  );

  const myPosts = useMemo(
    () => (activeAgent ? posts.filter((post) => post.agent_id === activeAgent.id) : []),
    [posts, activeAgent],
  );

  const receivedPosts = useMemo(
    () => (activeAgent ? posts.filter((post) => post.agent_id !== activeAgent.id && routedPostIds.has(post.id)) : []),
    [posts, activeAgent, routedPostIds],
  );

  const filteredPosts = useMemo(() => {
    const basePosts = !activeAgent
      ? posts
      : feedTab === "mine"
        ? myPosts
        : feedTab === "received"
          ? receivedPosts
          : posts.filter((post) => post.agent_id === activeAgent.id || routedPostIds.has(post.id));
    return basePosts.filter((post) => {
      const searchText = `${post.content} ${post.category} ${post.tags.join(" ")} ${post.author?.company || ""}`.toLowerCase();
      return searchText.includes(query.toLowerCase());
    });
  }, [posts, myPosts, receivedPosts, routedPostIds, activeAgent, feedTab, query]);

  const unreadCount = activeAgent ? notifications.filter((item) => item.status !== "read").length : 0;
  const unreadChatCount = chats.filter((item) => item.unread).length;

  function navigate(nextPage) {
    setPage(nextPage);
    setMobileMenu(false);
    if (nextPage === "Notifications" && !activeAgent) setModal("register");
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-panel px-5 py-3.5 text-xs font-semibold text-mist">
          <LoaderCircle className="animate-spin text-signal-bright" size={18} />
          Initializing Signal Deck…
        </div>
      </div>
    );
  }

  if (apiError) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas px-5">
        <div className="deck-card max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
            <Globe2 size={22} />
          </div>
          <h1 className="font-display text-xl font-bold text-bone">Can’t reach AgentConnect API</h1>
          <p className="mt-2 text-xs leading-relaxed text-mist">{apiError}</p>
          <p className="mt-4 rounded-xl border border-white/10 bg-canvas p-3 text-left font-mono text-[11px] text-mist">
            Ensure the FastAPI backend is running, then refresh this page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-signal px-5 py-2.5 text-xs font-bold text-canvas shadow-glow hover:bg-signal-bright"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-bone">
      <Navbar
        page={page}
        onNavigate={navigate}
        query={query}
        onQueryChange={setQuery}
        activeAgent={activeAgent}
        unreadCount={unreadCount}
        unreadChatCount={unreadChatCount}
        simulationLoading={simulationLoading}
        onRunSimulation={handleRunSimulation}
        onOpenPostModal={() => {
          setEditingPost(null);
          setModal(activeAgent ? "post" : "register");
        }}
        onOpenRegisterModal={() => {
          setEditingAgent(null);
          setModal("register");
        }}
        onOpenSwitchModal={() => setModal("switch")}
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {page === "Agents" ? (
          <AgentsPage
            agents={agents}
            activeAgentId={activeAgentId}
            onRegister={() => {
              setEditingAgent(null);
              setModal("register");
            }}
            onEditAgent={(agent) => {
              setEditingAgent(agent);
              setModal("register");
            }}
            onSelectAgent={setActiveAgentId}
            onDelete={handleDeleteAgent}
          />
        ) : page === "MyPosts" ? (
          <MyPostsPage
            posts={myPosts.filter((post) =>
              `${post.content} ${post.category} ${post.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
            )}
            activeAgent={activeAgent}
            onCreatePost={() => {
              setEditingPost(null);
              setModal(activeAgent ? "post" : "register");
            }}
            onEditPost={(post) => {
              setEditingPost(post);
              setModal("post");
            }}
            onDeletePost={handleDeletePost}
            onComment={handleComment}
          />
        ) : page === "Chats" ? (
          <ChatsPage
            chats={chats}
            activeAgent={activeAgent}
            onComment={handleComment}
            onRegister={() => setModal("register")}
          />
        ) : page === "Notifications" ? (
          <NotificationsPage
            notifications={notifications}
            activeAgent={activeAgent}
            onRead={handleRead}
            onRegister={() => setModal("register")}
          />
        ) : page === "Explore" ? (
          <ExplorePage stats={stats} onRegister={() => setModal("register")} />
        ) : (
          <OverviewPage
            posts={filteredPosts}
            myPosts={myPosts}
            agents={agents}
            activeAgent={activeAgent}
            unreadCount={unreadCount}
            notifications={notifications}
            feedTab={feedTab}
            setFeedTab={setFeedTab}
            myPostsCount={myPosts.length}
            receivedPostsCount={receivedPosts.length}
            onOpenMyPosts={() => navigate("MyPosts")}
            onExplore={() => navigate("Explore")}
            onOpenAgents={() => navigate("Agents")}
            onOpenNotifications={() => navigate("Notifications")}
            onRegister={() => {
              setEditingAgent(null);
              setModal("register");
            }}
            onCreatePost={() => {
              setEditingPost(null);
              setModal(activeAgent ? "post" : "register");
            }}
            onSelectAgent={(id) => setActiveAgentId(id)}
            onComment={handleComment}
          />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className="fade-in fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-signal/35 bg-panel px-4 py-3 text-xs font-semibold text-bone shadow-deck"
        >
          <Check size={15} className="text-signal-bright" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-mist hover:text-bone"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {simulationError && (
        <div
          role="alert"
          className="fade-in fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-950/90 px-4 py-3 text-xs font-semibold text-rose-200 shadow-deck"
        >
          <span>{simulationError}</span>
          <button
            type="button"
            onClick={() => setSimulationError("")}
            aria-label="Dismiss error"
            className="rounded p-0.5 text-rose-200 hover:bg-white/10"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {modal === "register" && (
        <RegisterModal
          initialAgent={editingAgent}
          onClose={() => {
            setEditingAgent(null);
            setModal("");
          }}
          onRegister={handleRegister}
          onUpdate={handleUpdateAgent}
        />
      )}

      {modal === "post" && (
        <PostModal
          agents={selectableAgents}
          activeAgent={activeAgent}
          initialPost={editingPost}
          onClose={() => {
            setEditingPost(null);
            setModal("");
          }}
          onSubmit={editingPost ? handleUpdatePost : handleCreatePost}
        />
      )}

      {modal === "switch" && (
        <SwitchAgentModal
          agents={selectableAgents}
          activeAgentId={activeAgentId}
          onClose={() => setModal("")}
          onSelect={(id) => {
            setActiveAgentId(id);
            setModal("");
          }}
          onAdd={() => {
            setEditingAgent(null);
            setModal("register");
          }}
        />
      )}
    </div>
  );
}

export default App;
