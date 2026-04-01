import React, { useState } from "react";
import axios from "axios";
import { Container, Form, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Register() {
  const navigate = useNavigate();

  const [userType, setUserType] = useState("student"); // student | parent
  const [formData, setFormData] = useState({
    name: "",
    parentName: "",
    registerNo: "",
    studentClass: "",
    password: "",
    phoneNumber: "",
    email: "",
  });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const API_URL = "http://127.0.0.1:8000";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { name, parentName, registerNo, studentClass, password, phoneNumber, email } = formData;
    const nameRegex = /^[a-zA-Z\s]+$/;
    const alphaNumericRegex = /^[a-zA-Z0-9]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    if (userType === "student") {
      if (!nameRegex.test(name)) return "Student Name must contain only letters and spaces.";
      if (!nameRegex.test(parentName)) return "Parent Name must contain only letters and spaces.";
      if (!alphaNumericRegex.test(registerNo)) return "Register Number must be alphanumeric.";
      if (!alphaNumericRegex.test(studentClass)) return "Class must be alphanumeric.";
      if (password.length < 6) return "Password must be at least 6 characters long.";
      if (!/(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) {
        return "Password must contain letters, numbers, and at least one special character (!@#$%^&*).";
      }
    } else {
      if (!nameRegex.test(name)) return "Parent Name must contain only letters and spaces.";
      if (!phoneRegex.test(phoneNumber)) return "Phone Number must be exactly 10 digits.";
      if (!emailRegex.test(email)) return "Invalid Email format.";
      if (password.length < 6) return "Password must be at least 6 characters long.";
      if (!/(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) {
        return "Password must contain letters, numbers, and at least one special character (!@#$%^&*).";
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      if (userType === "student") {
        await axios.post(`${API_URL}/students/register`, {
          name: formData.name,
          parent_name: formData.parentName,
          register_no: formData.registerNo,
          student_class: formData.studentClass,
          password: formData.password,
        });
      } else {
        await axios.post(`${API_URL}/parents/register`, {
          parent_name: formData.name,
          phone_number: formData.phoneNumber,
          email: formData.email,
          password: formData.password,
        });
      }

      // ✅ Directly navigate to login after success
      navigate("/login");

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Registration failed. Try again.");
    }
  };

  return (
    <div className="auth-container">
      <Container style={{ maxWidth: "550px" }}>
        <div className="auth-card glass-card">
          <div className="auth-logo">
            <i className="bi bi-person-plus-fill"></i>
          </div>
          <h2 className="text-center mb-2 fw-bold" style={{ color: "var(--primary)" }}>
            Create Account
          </h2>
          <p className="text-center text-muted mb-4">
            Join SmartStudy as a {userType}
          </p>

          <div className="d-flex justify-content-center gap-3 mb-4">
            <button
              className={`btn-secondary ${userType === "student" ? "active-role" : ""}`}
              style={{
                borderColor: userType === "student" ? "var(--primary)" : "transparent",
                background: userType === "student" ? "#e0e7ff" : "transparent",
                color: userType === "student" ? "var(--primary)" : "inherit"
              }}
              onClick={() => setUserType("student")}
            >
              Student
            </button>
            <button
              className={`btn-secondary ${userType === "parent" ? "active-role" : ""}`}
              style={{
                borderColor: userType === "parent" ? "var(--primary)" : "transparent",
                background: userType === "parent" ? "#e0e7ff" : "transparent",
                color: userType === "parent" ? "var(--primary)" : "inherit"
              }}
              onClick={() => setUserType("parent")}
            >
              Parent
            </button>
          </div>

          {error && <Alert variant="danger" className="text-center border-0 bg-danger text-white mb-4" style={{ borderRadius: '12px' }}>{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            {userType === "student" ? (
              <>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold small text-muted">Full Name</Form.Label>
                  <input
                    className="input-field"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold small text-muted">Parent's Name</Form.Label>
                  <input
                    className="input-field"
                    type="text"
                    name="parentName"
                    value={formData.parentName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <Form.Label className="fw-bold small text-muted">Registration No.</Form.Label>
                    <input
                      className="input-field"
                      type="text"
                      name="registerNo"
                      value={formData.registerNo}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <Form.Label className="fw-bold small text-muted">Class / Grade</Form.Label>
                    <input
                      className="input-field"
                      type="text"
                      name="studentClass"
                      value={formData.studentClass}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold small text-muted">Password</Form.Label>
                  <input
                    className="input-field"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <small className="text-muted" style={{ fontSize: '0.75rem' }}>Min 6 alphanumeric chars & 1 special char</small>
                </Form.Group>
              </>
            ) : (
              <>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold small text-muted">Parent's Full Name</Form.Label>
                  <input
                    className="input-field"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold small text-muted">Email</Form.Label>
                  <input
                    className="input-field"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold small text-muted">Phone Number</Form.Label>
                  <input
                    className="input-field"
                    type="text"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold small text-muted">Password</Form.Label>
                  <input
                    className="input-field"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <small className="text-muted" style={{ fontSize: '0.75rem' }}>Min 6 alphanumeric chars & 1 special char</small>
                </Form.Group>
              </>
            )}

            <div className="d-grid">
              <button
                type="submit"
                className="btn-primary w-100 justify-content-center"
              >
                Create Account
              </button>
            </div>

            <div className="mt-4 text-center">
              <span className="text-muted small">Already had an account? </span>
              <a href="/login" className="fw-bold text-primary small">Login</a>
            </div>
          </Form>
        </div>
      </Container>
    </div>
  );
}

