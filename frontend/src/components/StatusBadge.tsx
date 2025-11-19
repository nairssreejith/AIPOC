import type { UserStatus } from "../types/api";

const statusClasses: Record<UserStatus, string> = {
  Pending: "status-badge status-pending",
  Approved: "status-badge status-approved",
  Rejected: "status-badge status-rejected",
};

export function StatusBadge({ status }: { status: UserStatus }) {
  return <span className={statusClasses[status]}>{status}</span>;
}
