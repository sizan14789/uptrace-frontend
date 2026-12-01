"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();

  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ authenticated: boolean }>("/auth/me", {
      skipAuthRedirect: true,
    })
      .then(() => {
        if (active) router.replace("/");
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) {
      toast.error("Password is required");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch<{ authenticated: boolean }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ password }),
        skipAuthRedirect: true,
      });
      toast.success("Signed in");
      router.replace("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid password");
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="loading-center">
        <Spinner large />
      </div>
    );
  }

  return (
    <div className="auth-box">
      <div className="auth-brand">
        <span className="brand-mark" aria-hidden="true" />
        uptrace
      </div>
      <p className="auth-subtitle">Enter password to continue</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {submitting ? <Spinner /> : "Sign in"}
        </button>
      </form>
    </div>
  );
}
