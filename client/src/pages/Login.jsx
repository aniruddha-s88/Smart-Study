import React, { useState } from "react";
import { Container, Form, Button } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Login() {
  const [role, setRole] = useState("student");
  const [credentials, setCredentials] = useState({
    regNo: "",
    password: "",
  });

  const navigate = useNavigate();
  const API_URL = "http://127.0.0.1:8000";

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;

      if (role === "student") {
        response = await axios.post(`${API_URL}/students/login`, {
          register_no: credentials.regNo,
          password: credentials.password,
        });
        alert("Student login successful!");
        localStorage.setItem("student", JSON.stringify(response.data));
        navigate("/student-portal");
      } else if (role === "parent") {
        response = await axios.post(`${API_URL}/parents/login`, {
          email: credentials.regNo, // parents will log in using email
          password: credentials.password,
        });
        alert("Parent login successful!");
        localStorage.setItem("parent", JSON.stringify(response.data));
        navigate("/parent-dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Invalid credentials");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-card">
        <div className="auth-logo">
          <i className="bi bi-book-half"></i>
        </div>
        <h2 className="mb-2 fw-bold" style={{ color: "var(--primary)" }}>
          Welcome Back
        </h2>
        <p className="text-muted mb-4">
          Login to your SmartStudy account
        </p>

        <div className="d-flex justify-content-center gap-3 mb-4">
          <button
            className={`btn-secondary ${role === "student" ? "active-role" : ""}`}
            style={{
              borderColor: role === "student" ? "var(--primary)" : "transparent",
              background: role === "student" ? "#e0e7ff" : "transparent",
              color: role === "student" ? "var(--primary)" : "inherit"
            }}
            onClick={() => setRole("student")}
          >
            Student
          </button>
          <button
            className={`btn-secondary ${role === "parent" ? "active-role" : ""}`}
            style={{
              borderColor: role === "parent" ? "var(--primary)" : "transparent",
              background: role === "parent" ? "#e0e7ff" : "transparent",
              color: role === "parent" ? "var(--primary)" : "inherit"
            }}
            onClick={() => setRole("parent")}
          >
            Parent
          </button>
        </div>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3 text-start">
            <Form.Label className="fw-bold small text-muted">
              {role === "student" ? "Registration Number" : "Parent Email"}
            </Form.Label>
            <input
              className="input-field"
              type={role === "student" ? "text" : "email"}
              name="regNo"
              placeholder={
                role === "student"
                  ? "e.g. REG123"
                  : "e.g. parent@example.com"
              }
              value={credentials.regNo}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4 text-start">
            <Form.Label className="fw-bold small text-muted">Password</Form.Label>
            <input
              className="input-field"
              type="password"
              name="password"
              placeholder="••••••••"
              value={credentials.password}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <div className="d-grid">
            <button
              type="submit"
              className="btn-primary w-100 justify-content-center"
            >
              Login
            </button>
          </div>

          <div className="mt-4 text-center">
            <span className="text-muted small">Don't have an account? </span>
            <a href="/register" className="fw-bold text-primary small">Register</a>
          </div>
        </Form>
      </div>
    </div>
  );
}

