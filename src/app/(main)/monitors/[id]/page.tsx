"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { formatInterval, formatRelativeTime } from "@/lib/time";
import { usePolling } from "@/lib/usePolling";
import type {
  Monitor,
  MonitorHistoryItem,
  MonitorUptime,
} from "@/lib/types";

export default function MonitorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();

  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [history, setHistory] = useState<MonitorHistoryItem[]>([]);
  const [uptime, setUptime] = useState<MonitorUptime | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [monitorData, historyData, uptimeData] = await Promise.all([
          apiFetch<Monitor>(`/monitors/${id}`),
          apiFetch<MonitorHistoryItem[]>(`/monitors/${id}/history`),
          apiFetch<MonitorUptime>(`/monitors/${id}/uptime?hours=24`),
        ]);
        if (!active) return;
        setMonitor(monitorData);
        setHistory(historyData);
        setUptime(uptimeData);
      } catch (err) {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Failed to load monitor"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, toast]);

  const silentRefresh = useCallback(async () => {
    try {
      const [monitorData, historyData, uptimeData] = await Promise.all([
        apiFetch<Monitor>(`/monitors/${id}`),
        apiFetch<MonitorHistoryItem[]>(`/monitors/${id}/history`),
        apiFetch<MonitorUptime>(`/monitors/${id}/uptime?hours=24`),
      ]);
      setMonitor(monitorData);
      setHistory(historyData);
      setUptime(uptimeData);
    } catch {
      // 401 redirects inside apiFetch; ignore transient background poll errors
    }
  }, [id]);

  usePolling(silentRefresh, 30_000, !loading && monitor !== null);

  async function handleToggleStatus() {
    if (!monitor) return;
    const nextStatus = monitor.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    setToggling(true);
    try {
      await apiFetch<{ id: number }>(`/monitors/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setMonitor((prev) => (prev ? { ...prev, status: nextStatus } : prev));
      toast.success(
        nextStatus === "PAUSED" ? "Monitor paused" : "Monitor resumed"
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update monitor"
      );
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await apiFetch<void>(`/monitors/${id}`, { method: "DELETE" });
      toast.success("Monitor deleted");
      router.push("/");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete monitor"
      );
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-center">
        <Spinner large />
      </div>
    );
  }

  if (!monitor) {
    return (
      <>
        <Link href="/" className="back-link">
          &larr; Back to monitors
        </Link>
        <div className="empty-state">Monitor not found.</div>
      </>
    );
  }

  return (
    <div className="animate-in">
      <Link href="/" className="back-link">
        &larr; Back to monitors
      </Link>

      <div className="card">
        <div className="detail-header">
          <div className="card-title-group">
            <h1 className="page-heading">{monitor.name}</h1>
            <div className="card-url">{monitor.url}</div>
          </div>
          <div className="detail-actions">
            <StatusBadge status={monitor.last_status} />
            <button
              type="button"
              className="btn btn-secondary"
              disabled={toggling || deleting}
              onClick={handleToggleStatus}
            >
              {toggling ? (
                <Spinner />
              ) : monitor.status === "ACTIVE" ? (
                "Pause"
              ) : (
                "Resume"
              )}
            </button>
            <button
              type="button"
              className="btn btn-danger-outline"
              disabled={deleting || toggling}
              onClick={handleDelete}
            >
              {deleting ? <Spinner /> : "Delete"}
            </button>
          </div>
        </div>

        <div className="detail-stats">
          <div className="stat-item">
            <span className="stat-label">Interval</span>
            <span className="stat-value">
              Every {formatInterval(monitor.interval)}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Timeout</span>
            <span className="stat-value">{monitor.timeout}ms</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Last checked</span>
            <span className="stat-value">
              {monitor.checked_at
                ? formatRelativeTime(monitor.checked_at)
                : "Never"}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Config</span>
            <span className="stat-value">{monitor.status}</span>
          </div>
        </div>

        <div className="uptime-meter">
          <div className="uptime-meter-head">
            <span className="uptime-meter-title">24h Uptime</span>
            <div className="uptime-meter-value">
              <span className="uptime-percent">
                {uptime?.uptime !== null && uptime?.uptime !== undefined
                  ? `${uptime.uptime}%`
                  : "—"}
              </span>
              {uptime?.total_checks ? (
                <span className="uptime-counts">
                  ({uptime.up_checks}/{uptime.total_checks} checks)
                </span>
              ) : (
                <span className="uptime-counts">No checks in last 24h</span>
              )}
            </div>
          </div>
          <div
            className="uptime-track"
            role="progressbar"
            aria-valuenow={uptime?.uptime ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="24 hour uptime percentage"
          >
            <div
              className={`uptime-fill ${
                uptime?.uptime === null || uptime?.uptime === undefined
                  ? ""
                  : uptime.uptime >= 99
                    ? "uptime-fill-high"
                    : uptime.uptime >= 90
                      ? "uptime-fill-mid"
                      : "uptime-fill-low"
              }`}
              style={{ width: `${uptime?.uptime ?? 0}%` }}
            />
          </div>
        </div>
      </div>

      <h2 className="section-heading">Recent checks ({history.length})</h2>

      {history.length === 0 ? (
        <div className="empty-state">No checks yet.</div>
      ) : (
        <div className="history-list">
          {history.map((item, idx) => (
            <div key={`${item.checked_at}-${idx}`} className="history-row">
              <div>
                <StatusBadge status={item.status} />
              </div>
              <div className="history-code">
                {item.status_code !== null ? `HTTP ${item.status_code}` : "—"}
              </div>
              <div className={item.error ? "history-error" : "history-ok-note"}>
                {item.error || (item.status === "UP" ? "OK" : "Request failed")}
              </div>
              <div className="history-time">
                {formatRelativeTime(item.checked_at)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
