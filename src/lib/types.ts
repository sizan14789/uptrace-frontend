export type MonitorConfigStatus = "ACTIVE" | "PAUSED";
export type CheckStatus = "UP" | "DOWN";

export interface Monitor {
  id: number;
  name: string;
  url: string;
  status: MonitorConfigStatus;
  interval: number;
  timeout: number;
  last_status: CheckStatus | null;
  status_code: number | null;
  checked_at: string | null;
}

export interface MonitorHistoryItem {
  monitor_id: number;
  status: CheckStatus;
  status_code: number | null;
  error: string | null;
  checked_at: string;
}

export interface CreateMonitorPayload {
  name: string;
  url: string;
  interval: number;
  timeout: number;
}
