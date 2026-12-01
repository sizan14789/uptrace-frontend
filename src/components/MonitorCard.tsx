"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { formatInterval, formatRelativeTime } from "@/lib/time";
import type { Monitor } from "@/lib/types";

interface MonitorCardProps {
  monitor: Monitor;
  deleting: boolean;
  index: number;
  onDelete: (id: number) => void;
}

export function MonitorCard({
  monitor,
  deleting,
  index,
  onDelete,
}: MonitorCardProps) {
  function handleDeleteClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    onDelete(monitor.id);
  }

  const statusClass =
    monitor.last_status === "UP"
      ? "card-status-up"
      : monitor.last_status === "DOWN"
        ? "card-status-down"
        : "";

  return (
    <Link
      href={`/monitors/${monitor.id}`}
      className={`card card-clickable ${statusClass}`}
      style={{ animationDelay: `${Math.min(index * 45, 300)}ms` }}
    >
      <div className="card-top">
        <div className="card-title-group">
          <div className="card-name-row">
            <span className="card-name">{monitor.name}</span>
            <span className="card-arrow" aria-hidden="true">
              &rarr;
            </span>
          </div>
          <div className="card-url">{monitor.url}</div>
        </div>
        <div className="card-badges">
          {monitor.status === "PAUSED" && (
            <span className="badge badge-paused">Paused</span>
          )}
          <StatusBadge status={monitor.last_status} />
        </div>
      </div>

      <div className="card-meta">
        <div className="card-meta-left">
          <span>
            Last checked:{" "}
            {monitor.checked_at
              ? formatRelativeTime(monitor.checked_at)
              : "Never"}
          </span>
          <span className="meta-pill">
            Every {formatInterval(monitor.interval)}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-danger-ghost"
          disabled={deleting}
          onClick={handleDeleteClick}
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Link>
  );
}
