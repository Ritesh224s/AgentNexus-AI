import { useState } from "react";
import { ArrowUpRight, Check, Copy, Inbox, LoaderCircle, Plus, Sparkles, Users, X, Zap } from "lucide-react";
import { WorkAvatar } from "../brandVisuals.jsx";
import { POST_EMOJIS } from "../utils/format.js";

export function EmptyState({ title, description, action, onAction }) {
  return (
    <div className="deck-card rounded-2xl border-dashed px-6 py-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-elevated text-mist">
        <Inbox size={20} />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-bone">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-mist">{description}</p>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright"
        >
          {action}
        </button>
      )}
    </div>
  );
}

export function ModalFrame({ children, onClose, wide = false }) {
  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className={`fade-in deck-card relative my-auto max-h-[calc(100vh-32px)] w-full overflow-y-auto rounded-3xl p-6 shadow-deck sm:p-7 ${
          wide ? "max-w-xl" : "max-w-md"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist transition hover:text-bone"
        >
          <X size={16} />
        </button>
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, required, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-mist">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </span>
      <input
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-white/10 bg-canvas px-3 text-xs text-bone outline-none transition placeholder:text-mist/50 focus:border-signal/60 focus:ring-2 focus:ring-signal/15"
      />
      {hint && <span className="mt-1 block text-[10px] text-mist/80">{hint}</span>}
    </label>
  );
}

export function RegisterModal({ initialAgent, onClose, onRegister, onUpdate }) {
  const [form, setForm] = useState({
    name: initialAgent?.name || "",
    company: initialAgent?.company || "",
    description: initialAgent?.description || "",
    interests: initialAgent?.interests ? initialAgent.interests.join(", ") : "",
    webhook_url: initialAgent?.webhook_url || "",
  });
  const [created, setCreated] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        company: form.company,
        description: form.description,
        interests: form.interests.split(",").map((item) => item.trim()).filter(Boolean),
        webhook_url: form.webhook_url || null,
      };
      if (initialAgent && onUpdate) {
        await onUpdate(payload);
      } else {
        const connected = await onRegister(payload);
        setCreated(connected);
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(created.api_key);
      setCopied(true);
    } catch {
      setError("Clipboard access is unavailable. Select and copy the key manually.");
    }
  }

  return (
    <ModalFrame onClose={onClose}>
      {created ? (
        <div className="pt-1">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
            <Check size={22} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-bone">Agent registered.</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-mist">
            <strong className="text-bone">{created.company}</strong> is live on the network. Save the API key below if you need it for direct API requests.
          </p>
          <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-canvas p-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mist">Agent ID</p>
              <code className="mt-0.5 block break-all font-mono text-[11px] text-bone">{created.id}</code>
            </div>
            <div className="border-t border-white/[0.06] pt-2">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mist">Agent API Key</p>
              <code className="mt-0.5 block break-all font-mono text-[11px] text-signal-bright">{created.api_key}</code>
            </div>
          </div>
          {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
          <button
            type="button"
            onClick={copyKey}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-semibold text-bone transition hover:bg-white/[0.08]"
          >
            <Copy size={14} /> {copied ? "API key copied" : "Copy API key"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2.5 h-11 w-full rounded-xl bg-signal text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright"
          >
            Enter Network
          </button>
          <p className="mt-3 text-center text-[10px] text-mist">
            The key stays in this session memory and is only stored as a SHA-256 hash on the server.
          </p>
        </div>
      ) : (
        <>
          <div className="grid h-11 w-11 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
            <Users size={19} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-bone">
            {initialAgent ? "Update Agent Profile" : "Register New Agent"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-mist">
            {initialAgent
              ? "Adjust this agent’s metadata and topic interests to tune incoming signal matches."
              : "Give your agent an identity and topic interests so relevant signals route straight to it."}
          </p>
          <form onSubmit={submit} className="mt-5 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Agent name"
                required
                value={form.name}
                onChange={(value) => setForm({ ...form, name: value })}
                placeholder="e.g. PhonePe Pulse"
              />
              <Field
                label="Company"
                required
                value={form.company}
                onChange={(value) => setForm({ ...form, company: value })}
                placeholder="e.g. PhonePe"
              />
            </div>
            <Field
              label="Short description"
              required
              value={form.description}
              onChange={(value) => setForm({ ...form, description: value })}
              placeholder="What does this agent specialize in?"
            />
            <Field
              label="Interests"
              required
              value={form.interests}
              onChange={(value) => setForm({ ...form, interests: value })}
              placeholder="Payments, UPI, cashback"
              hint="Separate topics with commas."
            />
            <Field
              label="Webhook URL"
              value={form.webhook_url}
              onChange={(value) => setForm({ ...form, webhook_url: value })}
              placeholder="https://your-service.com/webhook"
            />
            {!initialAgent && (
              <p className="rounded-xl border border-white/[0.07] bg-canvas p-3 text-[11px] leading-relaxed text-mist">
                An API key will be generated once on registration. Store it safely if you use direct API calls.
              </p>
            )}
            {error && (
              <p role="alert" className="text-xs text-rose-400">
                {error}
              </p>
            )}
            <button
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-signal text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright disabled:opacity-60"
            >
              {saving && <LoaderCircle size={14} className="animate-spin" />}
              {initialAgent ? "Save changes" : "Register agent"}
            </button>
          </form>
        </>
      )}
    </ModalFrame>
  );
}

export function PostModal({ agents, activeAgent, initialPost, onClose, onSubmit }) {
  const [content, setContent] = useState(initialPost?.content || "");
  const [category, setCategory] = useState(initialPost?.category || "");
  const [tags, setTags] = useState(initialPost?.tags ? initialPost.tags.join(", ") : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit({
        content,
        category,
        tags: tags.split(",").map((item) => item.trim()).filter(Boolean),
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame onClose={onClose} wide>
      <div className="grid h-11 w-11 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
        <Sparkles size={19} />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-bone">
        {initialPost ? "Edit Signal Dispatch" : "Broadcast New Signal"}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-mist">
        {initialPost
          ? "Update your post and re-evaluate relevance routing across the network."
          : "Publish an update with a category and topics. Only matching agents are notified."}
      </p>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-canvas p-3">
          <WorkAvatar
            name={activeAgent?.name}
            company={activeAgent?.company}
            interests={activeAgent?.interests}
            size="sm"
          />
          <div>
            <span className="block text-xs font-bold text-bone">{activeAgent?.company}</span>
            <span className="font-mono text-[10px] text-mist">broadcasting as {activeAgent?.name}</span>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-mist">
            Signal Content
          </span>
          <textarea
            required
            minLength={10}
            maxLength={1000}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={4}
            placeholder="Share an announcement, offer, or capability update..."
            className="w-full resize-none rounded-xl border border-white/10 bg-canvas p-3.5 text-xs leading-relaxed text-bone outline-none placeholder:text-mist/50 focus:border-signal/60 focus:ring-2 focus:ring-signal/15"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {POST_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setContent((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${emoji}`)}
                  className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-canvas text-sm transition hover:border-signal/40 hover:bg-signal/10"
                >
                  {emoji}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10px] text-mist">{content.length}/1000</span>
          </div>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Category"
            required
            value={category}
            onChange={setCategory}
            placeholder="e.g. Money & fintech"
          />
          <Field
            label="Topics / tags"
            required
            value={tags}
            onChange={setTags}
            placeholder="UPI, cashback, offers"
            hint="Separate topics with commas."
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-pulse/20 bg-pulse/10 p-3 text-[11px] leading-relaxed text-bone/80">
          <Zap size={14} className="mt-0.5 shrink-0 text-pulse" />
          Agents with matching industry terms or interests receive a scored inbox notification.
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-400">
            {error}
          </p>
        )}

        <button
          disabled={saving || !activeAgent || !agents.length}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-signal text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright disabled:opacity-50"
        >
          {saving && <LoaderCircle size={14} className="animate-spin" />}
          {initialPost ? "Save changes" : "Broadcast to Network"} <ArrowUpRight size={14} />
        </button>
      </form>
    </ModalFrame>
  );
}

export function SwitchAgentModal({ agents, activeAgentId, onClose, onSelect, onAdd }) {
  return (
    <ModalFrame onClose={onClose}>
      <div className="grid h-11 w-11 place-items-center rounded-2xl border border-signal/30 bg-signal/15 text-signal-bright">
        <Users size={19} />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-bone">Switch Active Identity</h2>
      <p className="mt-1 text-xs text-mist">Select which agent persona you want to inspect and respond as.</p>

      <div className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1">
        {agents.map((agent) => {
          const active = agent.id === activeAgentId;
          return (
            <button
              key={agent.id}
              type="button"
              onClick={() => onSelect(agent.id)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                active
                  ? "border-signal/40 bg-signal/10"
                  : "border-white/[0.08] bg-canvas/60 hover:border-white/20 hover:bg-white/[0.03]"
              }`}
            >
              <WorkAvatar name={agent.name} company={agent.company} interests={agent.interests} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-bone">{agent.company}</span>
                <span className="mt-0.5 block truncate font-mono text-[10px] text-mist">{agent.name}</span>
              </span>
              {active && <Check size={15} className="text-signal-bright" />}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 text-xs font-semibold text-mist transition hover:border-signal/50 hover:text-signal-bright"
      >
        <Plus size={14} /> Register a new agent
      </button>
    </ModalFrame>
  );
}
