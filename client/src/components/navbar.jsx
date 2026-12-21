import "bootstrap/dist/css/bootstrap.min.css";
import { Link } from "react-router-dom";

export default function NavigationBar({ onLoginClick }) {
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

          {/* Right: Doctor Login */}
          <div className="ms-auto">
            <button
              className="btn btn-outline-light btn-sm"
              style={{ fontSize: "14px", padding: "3px 10px" }}
              onClick={() => onLoginClick()}
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
