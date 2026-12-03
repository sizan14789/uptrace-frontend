"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MonitorCard } from "@/components/MonitorCard";
import { Spinner } from "@/components/Spinner";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { usePolling } from "@/lib/usePolling";
import type { Monitor } from "@/lib/types";

export default function DashboardPage() {
  const toast = useToast();

  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [checkingNow, setCheckingNow] = useState(false);
  const [sendingMail, setSendingMail] = useState(false);

  const loadMonitors = useCallback(async () => {
    try {
      const data = await apiFetch<Monitor[]>("/monitors/");
      setMonitors(data);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load monitors"
      );
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    apiFetch<Monitor[]>("/monitors/")
      .then((data) => {
        if (active) setMonitors(data);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load monitors"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const silentRefresh = useCallback(async () => {
    try {
      const data = await apiFetch<Monitor[]>("/monitors/");
      setMonitors(data);
    } catch {
      // 401 redirects inside apiFetch; ignore transient background poll errors
    }
  }, []);

  usePolling(silentRefresh, 30_000, !loading);

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      await apiFetch<void>(`/monitors/${id}`, { method: "DELETE" });
      setMonitors((prev) => prev.filter((m) => m.id !== id));
      toast.success("Monitor deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete monitor"
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCheckNow() {
    setCheckingNow(true);
    try {
      const res = await apiFetch<{ checked: number }>("/record");
      toast.success(`Checked ${res.checked} active monitor(s)`);
      await loadMonitors();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to run checks"
      );
    } finally {
      setCheckingNow(false);
    }
  }

  async function handleSendDemoMail() {
    setSendingMail(true);
    try {
      await apiFetch("/mail");
      toast.success("Demo mail sent");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send demo mail"
      );
    } finally {
      setSendingMail(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-center">
        <Spinner large />
      </div>
    );
  }

  const upCount = monitors.filter((m) => m.last_status === "UP").length;
  const downCount = monitors.filter((m) => m.last_status === "DOWN").length;

  return (
    <div className="animate-in">
      <div className="toolbar">
        <div>
          <h1 className="page-heading">Monitors</h1>
          <p className="page-subheading">
            Real-time HTTP uptime &amp; latency checks
          </p>
        </div>
        <Link href="/create" className="btn btn-primary">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.5V12.5M3.5 8H12.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          Create Monitor
        </Link>
      </div>

      {monitors.length > 0 && (
        <div className="summary-strip">
          <div className="summary-tile">
            <span className="summary-label">Total</span>
            <span className="summary-value">{monitors.length}</span>
          </div>
          <div className="summary-tile">
            <span className="summary-label">Up</span>
            <span className="summary-value summary-value-up">{upCount}</span>
          </div>
          <div className="summary-tile">
            <span className="summary-label">Down</span>
            <span className="summary-value summary-value-down">
              {downCount}
            </span>
          </div>
        </div>
      )}

      {monitors.length === 0 ? (
        <div className="empty-state">No monitors yet. Create one.</div>
      ) : (
        <div className="monitor-grid">
          {monitors.map((monitor, idx) => (
            <MonitorCard
              key={monitor.id}
              monitor={monitor}
              index={idx}
              deleting={deletingId === monitor.id}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <div className="demo-section">
        <div className="demo-info">
          <span className="demo-title">Manual checks &amp; alerts</span>
          <span className="demo-label">
            Trigger an immediate check or test alert email
          </span>
        </div>
        <div className="demo-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={checkingNow}
            onClick={handleCheckNow}
          >
            {checkingNow ? (
              <Spinner />
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2.5V5.5H10.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            Check now
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={sendingMail}
            onClick={handleSendDemoMail}
          >
            {sendingMail ? (
              <Spinner />
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect
                  x="2"
                  y="3.5"
                  width="12"
                  height="9"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M2.5 4.5L8 8.5L13.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            Send demo mail
          </button>
        </div>
      </div>
    </div>
  );
}
