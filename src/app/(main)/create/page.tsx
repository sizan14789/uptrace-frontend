"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { formatInterval } from "@/lib/time";
import type { Monitor } from "@/lib/types";

export default function CreateMonitorPage() {
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [interval, setInterval] = useState("600");
  const [timeout, setTimeout] = useState("5000");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedUrl = url.trim();
    const parsedInterval = Number(interval);
    const parsedTimeout = Number(timeout);

    if (!trimmedName) {
      toast.error("Name is required");
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        toast.error("URL must start with http:// or https://");
        return;
      }
    } catch {
      toast.error("Enter a valid URL (e.g. https://example.com)");
      return;
    }

    if (!Number.isInteger(parsedInterval) || parsedInterval <= 0) {
      toast.error("Interval must be a positive whole number (seconds)");
      return;
    }

    if (!Number.isInteger(parsedTimeout) || parsedTimeout <= 0) {
      toast.error("Timeout must be a positive whole number (ms)");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch<Monitor>("/monitors/", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          url: trimmedUrl,
          interval: parsedInterval,
          timeout: parsedTimeout,
        }),
      });
      toast.success("Monitor created");
      router.push("/");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create monitor"
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="form-card animate-in">
      <Link href="/" className="back-link">
        &larr; Back to monitors
      </Link>

      <div className="toolbar">
        <div>
          <h1 className="page-heading">Create Monitor</h1>
          <p className="page-subheading">
            Add an HTTP endpoint to monitor on a schedule
          </p>
        </div>
      </div>

      <form className="card form-stack" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            className="input"
            placeholder="My API"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="url">URL</label>
          <input
            id="url"
            type="url"
            className="input"
            placeholder="https://example.com/health"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="interval">Interval (seconds)</label>
            <input
              id="interval"
              type="number"
              min={1}
              className="input"
              value={interval}
              onChange={(e) => setInterval(e.target.value)}
            />
            <span className="field-hint">
              {Number(interval) > 0
                ? `Every ${formatInterval(Number(interval))}`
                : "How often to check"}
            </span>
          </div>

          <div className="field">
            <label htmlFor="timeout">Timeout (ms)</label>
            <input
              id="timeout"
              type="number"
              min={1}
              className="input"
              value={timeout}
              onChange={(e) => setTimeout(e.target.value)}
            />
            <span className="field-hint">Max wait per request</span>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? <Spinner /> : "Create"}
          </button>
          <Link href="/" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
