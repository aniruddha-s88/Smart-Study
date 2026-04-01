import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaHome,
  FaUpload,
  FaTasks,
  FaSignOutAlt,
  FaUser,
  FaBolt
} from "react-icons/fa";
import "../App.css";

export default function SidebarLayout({ active = "", children }) {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("student"))?.student;

  useEffect(() => {
    if (!student) navigate("/login");
  }, [student, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("student");
    localStorage.removeItem("generatedPlan");
    localStorage.removeItem("planId");
    window.location.href = "/";
  };

  if (!student) return null;

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: <FaHome />, path: "/student-portal" },
    { id: "ai-planner", label: "AI Planner", icon: <FaBolt />, path: "/student-portal" }, // Redirects to portal for now since modal is there
    { id: "upload", label: "Upload", icon: <FaUpload />, path: "/upload" },
    { id: "tasks", label: "Tasks", icon: <FaTasks />, path: "/study-plans" },
    { id: "profile", label: "Profile", icon: <FaUser />, path: "/profile" },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand-badge">SS</div>
          <span className="brand-text">SmartStudy</span>
        </div>

        <div className="sidebar-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item w-100 ${active === item.id ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div style={{ marginTop: 'auto', padding: '16px' }}>
          <button
            className="btn-accent w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
          >
            <FaSignOutAlt /> <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
