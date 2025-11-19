import { useAuth } from "../contexts/AuthContext";
import { StatusBadge } from "../components/StatusBadge";

export function HomePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <section className="card" style={{ margin: "2rem auto", maxWidth: "900px" }}>
      <p className="muted-label">Dashboard</p>
      <h1 className="section-heading">Welcome {user.name}</h1>
      <p className="section-subtitle">Here is the current status of your onboarding journey.</p>
      <div className="actions-row" style={{ marginTop: "1.5rem" }}>
        <StatusBadge status={user.status} />
        {user.status === "Pending" && <span className="text-muted">Awaiting administrator approval</span>}
        {user.status === "Approved" && <span className="alert-success">You're ready to access the platform!</span>}
        {user.status === "Rejected" && <span className="alert-error">Please contact support for next steps.</span>}
      </div>
      <div className="grid-two-column" style={{ marginTop: "2rem" }}>
        <div className="card-muted">
          <h2 className="muted-label" style={{ letterSpacing: "0.05em" }}>
            Account details
          </h2>
          <dl style={{ marginTop: "1rem", fontSize: "0.95rem" }}>
            <div className="actions-row" style={{ justifyContent: "space-between" }}>
              <dt>Email:</dt>
              <dd style={{ fontWeight: 600 }}>{user.email}</dd>
            </div>
            <div className="actions-row" style={{ justifyContent: "space-between" }}>
              <dt>Role:</dt>
              <dd style={{ fontWeight: 600 }}>{user.role}</dd>
            </div>
          </dl>
        </div>
        <div className="card-muted">
          <h2 className="muted-label" style={{ letterSpacing: "0.05em" }}>
            Next steps
          </h2>
          <p className="text-muted" style={{ marginTop: "1rem" }}>
            {user.status === "Pending"
              ? "Keep this page open. You'll receive an email and this dashboard will update once an administrator reviews your application."
              : user.status === "Approved"
                ? "You now have full access. Explore admin features if your role allows it."
                : "Reach out to the onboarding team to re-evaluate your application."}
          </p>
        </div>
      </div>
    </section>
  );
}
