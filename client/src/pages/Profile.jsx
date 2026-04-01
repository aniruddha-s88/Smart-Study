import React from "react";
import SidebarLayout from "../components/SidebarLayout";
import { FaUser, FaIdCard, FaUserGraduate, FaUsers } from "react-icons/fa";

export default function Profile() {
  const student = JSON.parse(localStorage.getItem("student"))?.student;

  if (!student) return null;

  return (
    <SidebarLayout active="profile">
      <div className="top-bar mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">My Profile</h1>
          <p className="text-muted mb-0">Manage your personal information.</p>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="glass-card p-5 animate__animated animate__fadeInUp">
            <div className="d-flex flex-column align-items-center text-center mb-5">
              <div className="mb-3 p-1 rounded-circle bg-white border shadow-sm" style={{ width: 100, height: 100 }}>
                <div className="w-100 h-100 rounded-circle bg-primary text-white d-flex align-items-center justify-content-center display-4 fw-bold">
                  {student.name?.[0]?.toUpperCase() || "S"}
                </div>
              </div>
              <h2 className="h4 fw-bold text-dark mb-1">{student.name}</h2>
              <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill">Student Account</span>
            </div>

            <div className="row g-4">
              <div className="col-md-6">
                <div className="p-3 bg-light rounded-3 h-100 border">
                  <div className="d-flex align-items-center gap-2 mb-2 text-primary">
                    <FaIdCard />
                    <span className="small fw-bold text-uppercase">Registration No</span>
                  </div>
                  <div className="h6 fw-bold text-dark mb-0">{student.register_no}</div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="p-3 bg-light rounded-3 h-100 border">
                  <div className="d-flex align-items-center gap-2 mb-2 text-primary">
                    <FaUserGraduate />
                    <span className="small fw-bold text-uppercase">Class / Grade</span>
                  </div>
                  <div className="h6 fw-bold text-dark mb-0">{student.student_class}</div>
                </div>
              </div>
              <div className="col-12">
                <div className="p-3 bg-light rounded-3 h-100 border">
                  <div className="d-flex align-items-center gap-2 mb-2 text-primary">
                    <FaUsers />
                    <span className="small fw-bold text-uppercase">Parent / Guardian</span>
                  </div>
                  <div className="h6 fw-bold text-dark mb-0">{student.parent_name}</div>
                </div>
              </div>
            </div>

            <div className="mt-5 p-3 rounded-3 bg-info-subtle border border-info-subtle text-info-emphasis text-center small">
              <FaUser className="me-2" />
              To update these details, please contact your school administrator or support team.
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
