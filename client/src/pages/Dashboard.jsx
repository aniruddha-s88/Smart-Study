import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaUser,
  FaTasks,
  FaChartLine,
  FaTrophy,
  FaFire,
  FaCheckCircle,
  FaClock,
  FaBookOpen,
  FaSignOutAlt,
  FaSpinner,
  FaChild,
  FaPlus,
  FaGraduationCap
} from "react-icons/fa";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import "../App.css";

export default function ParentDashboard() {
  const navigate = useNavigate();
  const parentData = JSON.parse(localStorage.getItem("parent"));
  const parent = parentData?.parent || parentData; // Handle both nested and flat structures
  const API_URL = "http://127.0.0.1:8000";

  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [studyPlans, setStudyPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [showRegisterChild, setShowRegisterChild] = useState(false);
  const [childFormData, setChildFormData] = useState({
    name: "",
    registerNo: "",
    studentClass: "",
    password: "",
    email: "",
  });

  useEffect(() => {
    if (!parent?.parent_name) {
      navigate("/login");
      return;
    }

    fetchChildren();
  }, [parent?.parent_name]);

  /* ==============================
     FETCH CHILD DATA ON CHANGE
     ============================== */
  useEffect(() => {
    if (selectedChild) {
      fetchChildData();
    }
  }, [selectedChild]);

  /* ==============================
     API CALLS
     ============================== */

  const fetchChildren = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/parents/${parent.parent_name}/children`
      );

      const childrenList = response.data.children || [];
      setChildren(childrenList);

      // ✅ Auto-select FIRST child ONLY ONCE
      if (childrenList.length > 0 && !selectedChild) {
        setSelectedChild(childrenList[0].register_no);
      }
    } catch (error) {
      console.error("Error fetching children:", error);
    }
  };

  const fetchChildData = async () => {
    if (!parent?.parent_name || !selectedChild) return;

    setLoading(true);

    try {
      const [tasksRes, analyticsRes, plansRes] = await Promise.allSettled([
        axios.get(
          `${API_URL}/parents/${parent.parent_name}/children/${selectedChild}/tasks`
        ),
        axios.get(
          `${API_URL}/parents/${parent.parent_name}/children/${selectedChild}/analytics`
        ),
        axios.get(
          `${API_URL}/parents/${parent.parent_name}/children/${selectedChild}/study-plans`
        ),
      ]);

      /* TASKS */
      setTasks(
        tasksRes.status === "fulfilled"
          ? tasksRes.value.data.tasks || []
          : []
      );

      /* ANALYTICS */
      setAnalytics(
        analyticsRes.status === "fulfilled"
          ? analyticsRes.value.data
          : {
            performance: {
              total_tasks: 0,
              completed_tasks: 0,
              completion_rate: 0,
              total_hours_studied: 0,
              average_hours_per_day: 0,
              current_streak: 0,
              longest_streak: 0,
              total_study_days: 0,
            },
          }
      );

      /* STUDY PLANS */
      setStudyPlans(
        plansRes.status === "fulfilled"
          ? plansRes.value.data.study_plans || []
          : []
      );
    } catch (err) {
      console.error("Child data fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("parent");
    window.location.href = "/";
  };

  const getSelectedChildInfo = () => {
    return children.find((c) => c.register_no === selectedChild);
  };

  const handleRegisterChild = async (e) => {
    e.preventDefault();
    if (!parent || !parent.parent_name) {
      alert("Parent information not available. Please log in again.");
      return;
    }

    // Validate Name (Letters and spaces only)
    if (!/^[a-zA-Z\s]+$/.test(childFormData.name)) {
      alert("Child's Full Name must contain only letters and spaces.");
      return;
    }

    // Validate Password (Letters, numbers, special char, min 6)
    if (childFormData.password.length < 6 || !/(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(childFormData.password)) {
      alert("Password must be at least 6 characters long and contain letters, numbers, and at least one special character (!@#$%^&*).");
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/students/register`, {
        name: childFormData.name,
        parent_name: parent.parent_name, // Use logged-in parent's name
        register_no: childFormData.registerNo,
        student_class: childFormData.studentClass,
        password: childFormData.password,
        email: childFormData.email || null,
      });
      alert(response.data.message || "Child registered successfully!");
      setShowRegisterChild(false);
      setChildFormData({
        name: "",
        registerNo: "",
        studentClass: "",
        password: "",
        email: "",
      });
      // Refresh children list
      fetchChildren();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to register child. Please try again.");
      console.error("Error registering child:", error);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const todayTasks = tasks.filter((t) => t.study_date === today);
  const upcomingTasks = tasks.filter(
    (t) => t.study_date > today && t.completed === 0
  );
  const completedTasks = tasks.filter((t) => t.completed === 1);

  if (!parent || !parent.parent_name) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100">
        <p>Please log in again.</p>
      </div>
    );
  }

  // Sidebar Items mimicking child structure but for selections
  const sidebarItems = [
    { id: "overview", label: "Overview", icon: <FaChartLine /> },
    { id: "tasks", label: "Tasks", icon: <FaTasks /> },
    { id: "analytics", label: "Analytics", icon: <FaGraduationCap /> },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand-badge">P</div>
          <span className="brand-text">Parent Portal</span>
        </div>

        <div className="p-3">
          <div className="small fw-bold text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Your Children</div>
          <div className="d-flex flex-column gap-2 mb-4">
            {children.map(child => (
              <button
                key={child.register_no}
                onClick={() => setSelectedChild(child.register_no)}
                className={`btn d-flex align-items-center gap-2 w-100 text-start sm-btn ${selectedChild === child.register_no ? 'btn-primary' : 'btn-light text-muted'}`}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  border: selectedChild === child.register_no ? 'none' : '1px solid transparent',
                  background: selectedChild === child.register_no ? 'var(--grad-primary)' : 'rgba(255,255,255,0.5)'
                }}
              >
                <div className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: 28, height: 28,
                    background: selectedChild === child.register_no ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                    color: selectedChild === child.register_no ? '#fff' : '#64748b'
                  }}>
                  <FaChild size={14} />
                </div>
                <span className="text-truncate">{child.name}</span>
              </button>
            ))}
            <button
              onClick={() => setShowRegisterChild(true)}
              className="btn btn-sm btn-outline-primary d-flex align-items-center justify-content-center gap-2 mt-2"
              style={{ borderRadius: '10px', borderStyle: 'dashed' }}
            >
              <FaPlus /> Add Child
            </button>
          </div>
        </div>

        <div className="sidebar-nav mt-0">
          <div className="small fw-bold text-muted px-3 mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Menu</div>
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item w-100 ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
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

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <div className="top-bar mb-4">
          <div>
            <h1 className="h3 fw-bold mb-1">Parent Dashboard</h1>
            <p className="text-muted mb-0">Monitor your children's academic progress.</p>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className="fw-bold text-muted">{parent.parent_name}</span>
            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: 40, height: 40 }}>
              {parent.parent_name?.[0]}
            </div>
          </div>
        </div>

        {/* Dynamic Content */}
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5">
            <FaSpinner className="spinner-border text-primary mb-3" role="status" />
            <p className="text-muted">Loading data...</p>
          </div>
        ) : selectedChild && analytics ? (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="animate__animated animate__fadeIn">
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <h3 className="h5 fw-bold mb-0">Overview for <span className="text-primary">{getSelectedChildInfo()?.name}</span></h3>
                </div>

                {/* Stats Grid */}
                <div className="grid-cols-4 mb-4">
                  <div className="stat-card">
                    <div className="card-icon-wrapper bg-teal-light">
                      <FaCheckCircle />
                    </div>
                    <div className="text-muted small fw-bold">Completion Rate</div>
                    <div className="h2 fw-bold mb-0 text-dark">{(analytics.performance?.completion_rate || 0).toFixed(0)}%</div>
                    <div className="small text-muted mt-1">{analytics.performance?.completed_tasks}/{analytics.performance?.total_tasks} tasks</div>
                  </div>

                  <div className="stat-card">
                    <div className="card-icon-wrapper bg-indigo-light">
                      <FaClock />
                    </div>
                    <div className="text-muted small fw-bold">Study Hours</div>
                    <div className="h2 fw-bold mb-0 text-dark">{(analytics.performance?.total_hours_studied || 0).toFixed(1)}</div>
                    <div className="small text-muted mt-1">Total Hours</div>
                  </div>

                  <div className="stat-card">
                    <div className="card-icon-wrapper bg-rose-light">
                      <FaFire />
                    </div>
                    <div className="text-muted small fw-bold">Current Streak</div>
                    <div className="h2 fw-bold mb-0 text-dark">{analytics.performance?.current_streak} <span className="fs-6 text-muted">days</span></div>
                    <div className="small text-muted mt-1">Best: {analytics.performance?.longest_streak}</div>
                  </div>

                  <div className="stat-card">
                    <div className="card-icon-wrapper bg-amber-light">
                      <FaTrophy />
                    </div>
                    <div className="text-muted small fw-bold">Avg Quiz Score</div>
                    <div className="h2 fw-bold mb-0 text-dark">
                      {analytics.recent_quiz_scores && analytics.recent_quiz_scores.length > 0
                        ? Math.round(analytics.recent_quiz_scores.reduce((a, b) => a + b, 0) / analytics.recent_quiz_scores.length)
                        : 0}%
                    </div>
                    <div className="small text-muted mt-1">{analytics.total_quiz_attempts || 0} Attempts</div>
                  </div>
                </div>

                <div className="row g-4">
                  {/* Today's Tasks */}
                  <div className="col-lg-7">
                    <div className="glass-card p-4 h-100">
                      <h4 className="h6 fw-bold mb-3">📅 Today's Focus</h4>

                      {todayTasks.length === 0 ? (
                        <div className="text-center py-4 text-muted border rounded-3 bg-light">
                          <p className="mb-0">No tasks scheduled for today.</p>
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-3">
                          {todayTasks.map(task => (
                            <div key={task.id} className="d-flex align-items-center justify-content-between p-3 bg-light rounded-3 border border-light">
                              <div className="d-flex align-items-center gap-3">
                                <div className={`p-2 rounded-circle ${task.completed ? 'bg-success text-white' : 'bg-warning text-white'}`}>
                                  {task.completed ? <FaCheckCircle /> : <FaClock />}
                                </div>
                                <div>
                                  <div className="fw-bold text-dark">{task.topic}</div>
                                  <div className="small text-muted">{task.subject} • {task.hours} hrs</div>
                                </div>
                              </div>
                              {task.completed && <span className="badge bg-success-subtle text-success">Done</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Subject Breakdown */}
                  <div className="col-lg-5">
                    <div className="glass-card p-4 h-100">
                      <h4 className="h6 fw-bold mb-3">📊 Subject Performance</h4>
                      <div className="d-flex flex-column gap-4">
                        {analytics.subject_performance?.map((subj, idx) => (
                          <div key={idx}>
                            <div className="d-flex justify-content-between small fw-bold mb-1">
                              <span>{subj.subject}</span>
                              <span>{(subj.completion_rate || 0).toFixed(0)}%</span>
                            </div>
                            <div className="progress" style={{ height: 6 }}>
                              <div className="progress-bar" style={{
                                width: `${subj.completion_rate || 0}%`,
                                background: 'var(--grad-primary)'
                              }}></div>
                            </div>
                          </div>
                        ))}
                        {!analytics.subject_performance?.length && <p className="text-muted small">No data yet.</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TASKS TAB */}
            {activeTab === "tasks" && (
              <div className="animate__animated animate__fadeIn">
                <div className="glass-card p-4">
                  <h3 className="h5 fw-bold mb-4">All Tasks</h3>

                  <div className="d-flex gap-2 mb-4 overflow-auto pb-2">
                    <span className="badge bg-primary px-3 py-2 rounded-pill">Total: {tasks.length}</span>
                    <span className="badge bg-success px-3 py-2 rounded-pill">Completed: {completedTasks.length}</span>
                    <span className="badge bg-warning text-dark px-3 py-2 rounded-pill">Pending: {tasks.length - completedTasks.length}</span>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {tasks.length === 0 ? (
                      <p className="text-center py-5 text-muted">No tasks found.</p>
                    ) : (
                      tasks.map(task => (
                        <div key={task.id} className="d-flex align-items-center justify-content-between p-3 bg-white rounded-3 shadow-sm border">
                          <div>
                            <div className="fw-bold text-dark d-flex align-items-center gap-2">
                              {task.topic}
                              <span className="badge bg-light text-primary border">{task.subject}</span>
                            </div>
                            <div className="small text-muted mt-1">
                              📅 {task.study_date} • {task.hours} hrs
                            </div>
                          </div>
                          <span className={`badge ${task.completed ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                            {task.completed ? "Completed" : "Pending"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ANALYTICS TAB */}
            {/* Analytics Tab */}
            {activeTab === "analytics" && analytics && (
              <div className="animate__animated animate__fadeIn">
                <h3 className="h5 fw-bold mb-4">📊 Analytics Overview</h3>

                <div className="row g-4">
                  {/* Weekly Progress Bar Chart */}
                  <div className="col-lg-8">
                    <div className="glass-card p-4 mb-4">
                      <h3 className="h5 fw-bold mb-4">📈 Weekly Progress</h3>
                      {analytics.weekly_progress && analytics.weekly_progress.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={analytics.weekly_progress.map((week, idx) => ({
                            name: `W${idx + 1}`,
                            tasks: week.tasks_completed,
                            hours: week.hours_studied
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} />
                            <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                            <Tooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Bar dataKey="tasks" fill="#6366f1" name="Tasks Completed" radius={[8, 8, 0, 0]} />
                            <Bar dataKey="hours" fill="#0ea5e9" name="Hours Studied" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-5 text-muted">
                          <FaChartLine size={32} className="mb-2 opacity-50" />
                          <p className="small mb-0">No activity data available</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Subject Distribution Pie Chart */}
                  <div className="col-lg-4">
                    <div className="glass-card p-4 mb-4">
                      <h3 className="h5 fw-bold mb-4">📚 Subject Distribution</h3>
                      {analytics.subject_performance && analytics.subject_performance.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={analytics.subject_performance.map(s => ({ name: s.subject, value: s.hours_studied }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {analytics.subject_performance.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={['#6366f1', '#0ea5e9', '#f43f5e', '#a855f7', '#10b981', '#f59e0b'][index % 6]} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-5 text-muted">
                          <FaBookOpen size={32} className="mb-2 opacity-50" />
                          <p className="small mb-0">No subject data yet</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Performance Stats */}
                  <div className="col-12">
                    <div className="glass-card p-4">
                      <h3 className="h5 fw-bold mb-4">🎯 Performance Metrics</h3>
                      <div className="row g-3">
                        <div className="col-md-3">
                          <div className="text-center p-3 bg-light rounded-3">
                            <div className="h2 fw-bold text-primary mb-1">{analytics.performance.completion_rate}%</div>
                            <div className="small text-muted">Completion Rate</div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="text-center p-3 bg-light rounded-3">
                            <div className="h2 fw-bold text-success mb-1">{analytics.performance.total_hours_studied}</div>
                            <div className="small text-muted">Total Hours</div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="text-center p-3 bg-light rounded-3">
                            <div className="h2 fw-bold text-warning mb-1">{analytics.performance.current_streak}</div>
                            <div className="small text-muted">Current Streak</div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="text-center p-3 bg-light rounded-3">
                            <div className="h2 fw-bold text-info mb-1">{analytics.total_quiz_attempts || 0}</div>
                            <div className="small text-muted">Quiz Attempts</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </>
        ) : (
          <div className="text-center py-5">
            <div className="mb-3 display-4 text-muted">👨‍👩‍👧</div>
            <h3 className="h5 text-muted">Select a child to view details</h3>
            <p className="small text-muted">Click on a child in the sidebar to get started.</p>
          </div>
        )}
      </main>

      {/* Register Child Modal */}
      {showRegisterChild && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
          <div className="glass-card p-4 bg-white" style={{ width: "500px", maxWidth: "90%" }}>
            <h3 className="h5 fw-bold mb-4">Register New Child</h3>
            <form onSubmit={handleRegisterChild}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">Child's Name</label>
                <input className="input-field" required
                  value={childFormData.name}
                  onChange={e => setChildFormData({ ...childFormData, name: e.target.value })}
                  placeholder="Full Name"
                />
              </div>
              <div className="row">
                <div className="col-6 mb-3">
                  <label className="form-label small fw-bold text-muted">Reg No</label>
                  <input className="input-field" required
                    value={childFormData.registerNo}
                    onChange={e => setChildFormData({ ...childFormData, registerNo: e.target.value })}
                  />
                </div>
                <div className="col-6 mb-3">
                  <label className="form-label small fw-bold text-muted">Class</label>
                  <input className="input-field" required
                    value={childFormData.studentClass}
                    onChange={e => setChildFormData({ ...childFormData, studentClass: e.target.value })}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">Password</label>
                <input className="input-field" type="password" required
                  value={childFormData.password}
                  onChange={e => setChildFormData({ ...childFormData, password: e.target.value })}
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button type="button" className="btn-secondary" onClick={() => setShowRegisterChild(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Register Child</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
