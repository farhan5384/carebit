import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Which dashboard belongs to the signed-in user, or null when signed out.
function dashboardPath() {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (user.exp * 1000 < Date.now()) return null;
    if (user.patient_id) return `/dashboard/${user.patient_id}`;
    if (user.doctor_id) return `/doctor-dashboard/${user.doctor_id}`;
    if (user.admin_id) return `/admin-dashboard/${user.admin_id}`;
    return null;
  } catch {
    return null;
  }
}

export default function NavigationBar({ onLoginClick }) {
  useLocation(); // re-check the session after every page change
  const navigate = useNavigate();
  const { logout } = useAuth();
  const dashboard = dashboardPath();
  const linkStyle = { fontSize: "14px", padding: "3px 10px" };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("doctor_id");
    localStorage.removeItem("admin_id");
    navigate("/");
  };

  return (
    <div
      className="text-light"
      style={{
        backgroundColor: "rgba(12, 12, 135, 0.96)",
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 1000,
        paddingTop: "0.3rem",
        paddingBottom: "0.3rem",
        paddingLeft: "0.5rem",
        paddingRight: "0.5rem",
      }}
    >
      <div className="container-fluid">
        <div className="d-flex align-items-center justify-content-between w-100">
          {/* Left: Brand + Links */}
          <div
            className="d-flex align-items-center flex-wrap"
            style={{ gap: "1rem" }}
          >
            <div style={{ whiteSpace: "nowrap", marginRight: "2rem" }}>
              <span
                className="text-white fw-bold"
                style={{ fontSize: "22px", letterSpacing: "1px" }}
              >
                Carebit
              </span>
            </div>

            <div className="d-flex flex-wrap" style={{ gap: "1rem" }}>
              <Link
                to="/"
                className="text-white text-decoration-none"
                style={{ fontSize: "16px" }}
              >
                Home
              </Link>
              <Link
                to="/about"
                className="text-white text-decoration-none"
                style={{ fontSize: "16px" }}
              >
                About
              </Link>
              <Link
                to="/departments"
                className="text-white text-decoration-none"
                style={{ fontSize: "16px" }}
              >
                Departments
              </Link>
              <Link
                to="/pharmacy"
                className="text-white text-decoration-none"
                style={{ fontSize: "16px" }}
              >
                Pharmacy
              </Link>
              <Link
                to="/contact"
                className="text-white text-decoration-none"
                style={{ fontSize: "16px" }}
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Right: account */}
          <div className="ms-auto d-flex" style={{ gap: "0.5rem" }}>
            {dashboard ? (
              <>
                <Link to={dashboard} className="btn btn-outline-light btn-sm" style={linkStyle}>
                  Dashboard
                </Link>
                <button className="btn btn-light btn-sm" style={linkStyle} onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <button className="btn btn-outline-light btn-sm" style={linkStyle} onClick={() => onLoginClick()}>
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
