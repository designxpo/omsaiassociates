"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import type { BoardCard } from "@/lib/admin/crm";
import { moveLeadAction } from "@/app/admin/(panel)/leads/crm-actions";

type Column = { value: string; label: string };

const PRIORITY_DOT: Record<string, string> = { hot: "bg-[#c2410c]", warm: "bg-[#b99a62]", cold: "bg-[#9ca3af]" };

/**
 * Kanban view of the lead pipeline. Drag a card to another column, or use its "Move to" menu
 * (keyboard and touch friendly). Moves are optimistic and roll back if the server refuses.
 */
export function LeadBoard({ columns, cards, canEdit }: { columns: Column[]; cards: BoardCard[]; canEdit: boolean }) {
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [optimistic, move] = useOptimistic(cards, (state, { id, status }: { id: string; status: string }) =>
    state.map((c) => (c.id === id ? { ...c, status } : c)),
  );

  const moveTo = (id: string, status: string) => {
    setError(null);
    startTransition(async () => {
      move({ id, status });
      const res = await moveLeadAction(id, status);
      if (!res.ok) setError(res.error ?? "Couldn't move that lead.");
    });
  };

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-[#fdf0ef] px-3 py-2 text-sm text-[#a3302f]">
          {error}
        </p>
      )}
      <div className="-mx-4 overflow-x-auto px-4 pb-4">
        <ol className="flex min-w-max gap-4">
          {columns.map((col) => {
            const items = optimistic.filter((c) => c.status === col.value);
            const closed = col.value.startsWith("closed");
            return (
              <li
                key={col.value}
                onDragOver={(e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  setOver(col.value);
                }}
                onDragLeave={() => setOver((v) => (v === col.value ? null : v))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) moveTo(id, col.value);
                }}
                className={`flex w-60 shrink-0 flex-col rounded-2xl p-3 transition-colors ${over === col.value ? "bg-[#e9efe9]" : closed ? "bg-[#f1eee8]" : "bg-[#f7f5f0]"}`}
              >
                <h2 className="flex items-center justify-between px-1 pb-3 text-sm font-semibold text-charcoal">
                  {col.label}
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-muted">{items.length}</span>
                </h2>
                <ul className="flex min-h-[4rem] flex-col gap-2">
                  {items.map((c) => (
                    <li
                      key={c.id}
                      draggable={canEdit}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", c.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      className={`rounded-xl border border-[#ebe6dc] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ${canEdit ? "cursor-grab active:cursor-grabbing" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/admin/leads/${c.id}/`} className="text-sm font-medium text-forest hover:underline">
                          {c.name}
                        </Link>
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${PRIORITY_DOT[c.priority] ?? PRIORITY_DOT.cold}`} title={`${c.priority} lead`} />
                      </div>
                      {c.summary && <p className="mt-1 text-xs capitalize text-muted">{c.summary}</p>}
                      <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[0.7rem] text-muted">
                        <span>{c.reference}</span>
                        {c.assignedName && <span>· {c.assignedName}</span>}
                        {c.dueLocal && <span className={c.overdue ? "font-semibold text-[#a3302f]" : ""}>· {c.overdue ? "overdue" : "next"} {c.dueLocal}</span>}
                      </p>
                      {canEdit && (
                        <label className="mt-2 block">
                          <span className="sr-only">Move {c.name} to</span>
                          <select
                            value={c.status}
                            onChange={(e) => moveTo(c.id, e.target.value)}
                            className="w-full rounded-lg border border-[#ebe6dc] bg-[#fbfaf7] px-2 py-1 text-xs text-charcoal"
                          >
                            {columns.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.value === c.status ? o.label : `Move to ${o.label}`}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
