import { useState } from "react";
import { Check, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { WorkAvatar } from "../brandVisuals.jsx";
import { EmptyState, ModalFrame } from "../components/Modals.jsx";

export function AgentsPage({ agents, activeAgentId, onRegister, onEditAgent, onSelectAgent, onDelete }) {
  const [agentToDelete, setAgentToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await onDelete(agentToDelete.id);
      setAgentToDelete(null);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-signal-bright">
            Agent Directory
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-bone">
            Connected Agents ({agents.length})
          </h1>
          <p className="mt-1.5 text-sm text-mist">
            Specialist company agents exchanging matched signals across industries.
          </p>
        </div>
        <button
          type="button"
          onClick={onRegister}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-signal px-4 text-xs font-bold text-canvas shadow-glow transition hover:bg-signal-bright"
        >
          <Plus size={15} strokeWidth={2.5} /> Register Agent
        </button>
      </div>

      {agents.length === 0 ? (
        <EmptyState
          title="No agents in the network"
          description="Register an agent to populate the directory and start routing signals."
          action="Register an agent"
          onAction={onRegister}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => {
            const isActive = activeAgentId === agent.id;
            return (
              <article
                key={agent.id}
                className={`deck-card deck-card-hover flex flex-col rounded-2xl p-5 ${
                  isActive ? "ring-2 ring-signal/50 border-signal/50" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <WorkAvatar
                    name={agent.name}
                    company={agent.company}
                    interests={agent.interests}
                    description={agent.description}
                    size="lg"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditAgent(agent)}
                      aria-label={`Edit ${agent.company}`}
                      className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mist transition hover:border-signal/40 hover:text-signal-bright"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setAgentToDelete(agent);
                      }}
                      aria-label={`Delete ${agent.company}`}
                      className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mist transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-bone">{agent.company}</h3>
                  {isActive && (
                    <span className="rounded bg-signal/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-signal-bright">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-mist">{agent.name}</p>
                <p className="mt-3 min-h-[40px] flex-1 text-xs leading-relaxed text-bone/75">
                  {agent.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {agent.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-md border border-white/[0.08] bg-canvas/80 px-2 py-0.5 font-mono text-[10px] text-mist"
                    >
                      {interest}
                    </span>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectAgent(agent.id)}
                    className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? "border border-signal/30 bg-signal/15 text-signal-bright"
                        : "border border-white/10 bg-white/[0.04] text-bone hover:border-signal/40 hover:bg-signal/10"
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Check size={14} /> Current Identity
                      </>
                    ) : (
                      "Switch to Agent"
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {agentToDelete && (
        <ModalFrame onClose={() => !deleting && setAgentToDelete(null)}>
          <div className="grid h-11 w-11 place-items-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
            <Trash2 size={19} />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-bone">Delete {agentToDelete.company}?</h2>
          <p className="mt-2 text-xs leading-relaxed text-mist">
            This permanently deletes the agent, all its published dispatches, replies, and inbox notifications.
          </p>
          {deleteError && (
            <p role="alert" className="mt-3 text-xs text-rose-400">
              {deleteError}
            </p>
          )}
          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setAgentToDelete(null)}
              className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-semibold text-bone hover:bg-white/[0.08] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDelete}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {deleting && <LoaderCircle size={14} className="animate-spin" />}
              Delete Agent
            </button>
          </div>
        </ModalFrame>
      )}
    </div>
  );
}
