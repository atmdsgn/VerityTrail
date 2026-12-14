import { Icon, type IconName } from "./Icon";

export type Status = "complete" | "partial" | "failed" | "running" | "queued";

const STATUS_COPY: Record<Status, { icon: IconName; label: string }> = {
  complete: { icon: "check", label: "Complete" },
  partial: { icon: "alert", label: "Partial" },
  failed: { icon: "alert", label: "Failed" },
  running: { icon: "refresh", label: "Running" },
  queued: { icon: "info", label: "Queued" },
};

export function StatusChip({ status }: { status: Status }) {
  const copy = STATUS_COPY[status];

  return (
    <span className={`status-chip status-${status}`}>
      <Icon name={copy.icon} size={14} />
      <span>{copy.label}</span>
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="demo-badge">
      <Icon name="flask" size={14} />
      <span>Demo data</span>
    </span>
  );
}

