import type { CheckStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: CheckStatus | null }) {
  if (status === "UP") {
    return (
      <span className="badge badge-up">
        <span className="badge-dot-wrap" aria-hidden="true">
          <span className="badge-pulse" />
          <span className="badge-dot" />
        </span>
        UP
      </span>
    );
  }
  if (status === "DOWN") {
    return (
      <span className="badge badge-down">
        <span className="badge-dot-wrap" aria-hidden="true">
          <span className="badge-dot" />
        </span>
        DOWN
      </span>
    );
  }
  return (
    <span className="badge badge-unknown">
      <span className="badge-dot-wrap" aria-hidden="true">
        <span className="badge-dot" />
      </span>
      Never checked
    </span>
  );
}
