import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/apiClient";
import { useAuth } from "../contexts/AuthContext";
import type { UserResponse } from "../types/api";
import { StatusBadge } from "../components/StatusBadge";

export function PendingUsersPage() {
  const { token, logout } = useAuth();
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      try {
        const data = await apiFetch<UserResponse[]>("/admin/pending", {
          token,
          onUnauthorized: logout,
        });
        if (active) {
          setUsers(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load pending users");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchUsers();
    return () => {
      active = false;
    };
  }, [logout, token]);

  const handleDecision = useCallback(
    async (id: string, decision: "approve" | "reject") => {
    setError(null);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    try {
      await apiFetch(`/admin/${decision}/${id}`, {
        method: "POST",
        token,
        onUnauthorized: logout,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update user");
    }
    },
    [logout, token]
  );

  return (
    <section className="card" style={{ margin: "2rem auto", maxWidth: "960px" }}>
      <div className="actions-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p className="muted-label">Administrator</p>
          <h1 className="section-heading">Pending approvals</h1>
        </div>
        <span className="status-badge status-approved">{users.length} pending</span>
      </div>
      {error && <p className="alert-error" style={{ marginTop: "1rem" }}>{error}</p>}
      <div style={{ marginTop: "1rem" }}>
        {isLoading && <p className="text-muted">Loading pending users...</p>}
        {!isLoading && users.length === 0 && <p className="text-muted">No users are awaiting approval right now.</p>}
        {!isLoading && users.length > 0 && (
          <ul className="pending-list">
            {users.map((user) => (
              <li key={user.id} className="pending-item">
                <div>
                  <p style={{ fontWeight: 600 }}>{user.name}</p>
                  <p className="text-muted">{user.email}</p>
                </div>
                <div className="actions-row">
                  <StatusBadge status={user.status} />
                  <button type="button" onClick={() => handleDecision(user.id, "approve")} className="btn btn-success">
                    Approve
                  </button>
                  <button type="button" onClick={() => handleDecision(user.id, "reject")} className="btn btn-danger">
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
