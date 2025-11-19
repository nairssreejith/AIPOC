import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  `nav-link${isActive ? " active" : ""}`;

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="text-primary" style={{ fontWeight: 600 }}>
          Onboarding Portal
        </Link>
        <nav className="nav-links">
          {!user && (
            <>
              <NavLink to="/register" className={linkClasses}>
                Register
              </NavLink>
              <NavLink to="/login" className={linkClasses}>
                Login
              </NavLink>
            </>
          )}
          {user && (
            <>
              <NavLink to="/" className={linkClasses}>
                Home
              </NavLink>
              {isAdmin && (
                <NavLink to="/pending" className={linkClasses}>
                  Pending Users
                </NavLink>
              )}
              <button type="button" onClick={handleLogout} className="nav-link">
                Logout
              </button>
            </>
          )}
          <button type="button" onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </nav>
      </div>
    </header>
  );
}
