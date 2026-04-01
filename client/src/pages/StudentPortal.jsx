import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaBolt,
  FaBookOpen,
  FaCheckCircle,
  FaClock,
  FaFire,
  FaLightbulb,
  FaSignOutAlt,
  FaHome,
  FaTasks,
  FaUpload,
  FaUser,
  FaTrash,
  FaTrophy,
  FaChartLine,
} from "react-icons/fa";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import "../App.css";
import ReactMarkdown from 'react-markdown';

export default function StudentPortal() {
  const navigate = useNavigate();
  // Read student from localStorage once to avoid changing reference every render
  const student = useMemo(
    () => JSON.parse(localStorage.getItem("student"))?.student,
    []
  );
  const API_URL = "http://127.0.0.1:8000";

  const safeNumber = (value, fallback = 0) =>
    typeof value === "number" && !Number.isNaN(value) ? value : fallback;

  // ✅ Streak state with animation
  const [streak, setStreak] = useState(() => {
    const lastDate = localStorage.getItem("lastCompletedDate");
    const storedStreak = parseInt(localStorage.getItem("studyStreak")) || 0;
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const todayDate = new Date().toISOString().split("T")[0];

    if (!lastDate) return 0;
    if (lastDate === todayDate || lastDate === yesterday) return storedStreak;
    return 0;
  });

  const [streakPop, setStreakPop] = useState(false); // for simple pop animation
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [allTasks, setAllTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  // ✅ Update streak immediately when marking a task done
  const updateStreakOnCompletion = () => {
    const todayDate = new Date().toISOString().split("T")[0];
    const yesterdayDate = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const lastDone = localStorage.getItem("lastCompletedDate");
    const storedStreak = parseInt(localStorage.getItem("studyStreak")) || 0;

    // Already counted today
    if (lastDone === todayDate) return;

    let newStreak = 1; // default for first task
    if (lastDone === yesterdayDate) {
      newStreak = storedStreak + 1; // consecutive day
    }

    localStorage.setItem("studyStreak", newStreak);
    localStorage.setItem("lastCompletedDate", todayDate);

    // Trigger animation
    setStreakPop(true);
    setTimeout(() => setStreakPop(false), 500);

    // Update state immediately
    setStreak(newStreak);
  };

  const [aiPlans, setAiPlans] = useState([]);
  const [showAIModal, setShowAIModal] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [aiForm, setAiForm] = useState({ subject: "", topic: "", priority: "Medium", hours: 1 });

  useEffect(() => {
    if (!student) {
      navigate("/login");
      return;
    }

    // Fetch tasks
    axios
      .get(`${API_URL}/tasks/${student.register_no}`)
      .then((res) => setAllTasks(res.data || []))
      .catch(() => setAllTasks([]));

    // Fetch analytics
    fetchAnalytics();

    // Fetch streak from database
    fetchStreak();

    // Fetch AI Plans
    fetchAIPlans();
  }, [student, navigate]);

  const fetchAIPlans = async () => {
    try {
      const res = await axios.get(`${API_URL}/ai-study-plans/${student.register_no}`);
      setAiPlans(res.data || []);
    } catch (err) {
      console.error("Error fetching AI plans:", err);
    }
  };

  const handleGenerateAIPlan = async () => {
    if (!aiForm.subject || !aiForm.topic || !aiForm.hours) return;
    setGeneratingAI(true);
    try {
      await axios.post(`${API_URL}/ai-study-planner`, {
        student_register_no: student.register_no,
        ...aiForm
      });
      setShowAIModal(false);
      fetchAIPlans(); // Refresh list
      // Reset form
      setAiForm({ subject: "", topic: "", priority: "Medium", hours: 1 });
    } catch (err) {
      console.error("Error generating plan:", err);
      alert("Failed to generate plan. Please try again.");
    } finally {
      setGeneratingAI(false);
    }
  };
  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Are you sure you want to delete this study plan?")) return;
    try {
      await axios.delete(`${API_URL}/ai-study-plans/${planId}`);
      // Optimistically update UI
      setAiPlans(aiPlans.filter(plan => plan.id !== planId));
    } catch (err) {
      console.error("Error deleting plan:", err);
      alert("Failed to delete plan. Please try again.");
    }
  };

  const fetchAnalytics = async () => {
    if (!student) return;
    setLoadingAnalytics(true);
    try {
      const res = await axios.get(`${API_URL}/analytics/${student.register_no}`);
      setAnalytics(res.data);
    } catch (err) {
      console.error("Error fetching analytics:", err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchStreak = async () => {
    if (!student) return;
    try {
      const res = await axios.get(`${API_URL}/streak/${student.register_no}`);
      if (res.data.success) {
        setStreak(res.data.current_streak);
      }
    } catch (err) {
      console.error("Error fetching streak:", err);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(
      (task) => task.completed === 1 || task.completed === true
    ).length;
    const completedHours = allTasks
      .filter((task) => task.completed)
      .reduce((sum, task) => sum + parseFloat(task.hours || 0), 0);
    const xp = Math.round(completedHours * 10);
    const quizScore =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return {
      xp,
      goalsDone: completedTasks,
      totalGoals: Math.max(totalTasks, 1),
      quizScore,
      streakDays: streak,
    };
  }, [allTasks, streak]);

  // Subjects
  const subjects = useMemo(() => {
    if (!allTasks || allTasks.length === 0) return [];
    const subjectMap = {};
    allTasks.forEach((task) => {
      const name = task.subject || "Unknown";
      if (!subjectMap[name]) subjectMap[name] = { name, totalTasks: 0, totalHours: 0 };
      subjectMap[name].totalTasks += 1;
      subjectMap[name].totalHours += parseFloat(task.hours || 0);
    });

    return Object.values(subjectMap).map((subj) => {
      const progress = Math.min(100, Math.round((subj.totalHours / 20) * 100));
      let level = "Low";
      if (subj.totalHours > 15) level = "High";
      else if (subj.totalHours > 8) level = "Medium";
      return {
        name: subj.name,
        progress,
        level,
        colorClass: "subject-orange",
        icon: <FaBookOpen />,
      };
    });
  }, [allTasks]);

  // Today's tasks
  const tasks = useMemo(() => {
    return allTasks
      .filter((task) => task.study_date === today)
      .sort((a, b) => (a.study_time || "").localeCompare(b.study_time || ""))
      .map((task) => ({
        id: task.id,
        title: task.topic || "Untitled Task",
        subject: task.subject || "Unknown",
        time: task.study_time || "—",
        completed: task.completed === 1 || task.completed === true,
      }));
  }, [allTasks]);

  // Handle marking task done
  const handleMarkDone = async (taskId, currentStatus) => {
    if (currentStatus) return;
    try {
      updateStreakOnCompletion(); // ✅ update streak immediately
      await axios.put(`${API_URL}/tasks/${taskId}/complete`);
      const res = await axios.get(`${API_URL}/tasks/${student.register_no}`);
      setAllTasks(res.data || []);

      // Refresh analytics and streak
      fetchAnalytics();
      fetchStreak();
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("student");
    localStorage.removeItem("generatedPlan");
    localStorage.removeItem("planId");
    window.location.href = "/";
  };

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: <FaHome />, action: () => setActiveMenu("dashboard") },
    { id: "analytics", label: "Analytics", icon: <FaChartLine />, action: () => setActiveMenu("analytics") },
    { id: "ai-planner", label: "AI Study Planner", icon: <FaBolt />, action: () => setShowAIModal(true) },
    { id: "upload", label: "Upload", icon: <FaUpload />, action: () => navigate("/upload") },
    { id: "tasks", label: "Study Plans", icon: <FaTasks />, action: () => navigate("/study-plans") },
    { id: "profile", label: "Profile", icon: <FaUser />, action: () => navigate("/profile") },
  ];

  if (!student) return null;

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand-badge">SS</div>
          <span className="brand-text">SmartStudy</span>
        </div>

        <div className="sidebar-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item w-100 ${activeMenu === item.id ? "active" : ""}`}
              onClick={() => {
                setActiveMenu(item.id);
                item.action();
              }}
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
        {/* Top bar */}
        <div className="top-bar">
          <div>
            <h1 className="h3 fw-bold mb-1">Hello, {student.name?.split(" ")[0] || "Student"}! 👋</h1>
            <p className="text-muted mb-0">Let's make today productive.</p>
          </div>

          <div className={`badge-pill ${streakPop ? "animate-pop" : ""}`}
            style={{
              background: 'white',
              padding: '8px 16px',
              borderRadius: '50px',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#ef4444',
              fontWeight: 'bold'
            }}>
            <FaFire /> {streak} Day Streak
          </div>
        </div>

        {activeMenu === "dashboard" && (
          <>
            {/* Stats Grid */}
            <div className="grid-cols-4 mb-4">
              <div className="stat-card">
                <div className="card-icon-wrapper bg-amber-light">
                  <FaBolt />
                </div>
                <div className="text-muted small fw-bold">XP Earned</div>
                <div className="h2 fw-bold mb-0 text-dark">{stats.xp.toLocaleString()}</div>
              </div>

              <div className="stat-card">
                <div className="card-icon-wrapper bg-teal-light">
                  <FaCheckCircle />
                </div>
                <div className="text-muted small fw-bold">Goals Done</div>
                <div className="h2 fw-bold mb-0 text-dark">{stats.goalsDone}/{stats.totalGoals}</div>
                {analytics?.performance && (
                  <div className="text-success small mt-1">{safeNumber(analytics.performance.completion_rate).toFixed(0)}% Rate</div>
                )}
              </div>

              <div className="stat-card">
                <div className="card-icon-wrapper bg-indigo-light">
                  <FaLightbulb />
                </div>
                <div className="text-muted small fw-bold">Study Hours</div>
                <div className="h2 fw-bold mb-0 text-dark">
                  {analytics?.performance
                    ? safeNumber(analytics.performance.total_hours_studied).toFixed(1)
                    : (stats.xp / 10).toFixed(1)}
                </div>
              </div>

              {analytics && (
                <div className="stat-card">
                  <div className="card-icon-wrapper bg-rose-light">
                    <FaTrophy />
                  </div>
                  <div className="text-muted small fw-bold">Quiz Attempts</div>
                  <div className="h2 fw-bold mb-0 text-dark">{analytics.total_quiz_attempts || 0}</div>
                </div>
              )}
            </div>

            <div className="row g-4">
              {/* Today's Tasks */}
              <div className="col-lg-8">
                <div className="glass-card p-4 h-100">
                  <h3 className="h5 fw-bold mb-4">Today's Tasks</h3>

                  {tasks.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                      <FaClock className="mb-3 h2 opacity-25" />
                      <p>No tasks scheduled for today.</p>
                      <button className="btn-primary" onClick={() => navigate('/study-plans')}>
                        + Add Task
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {tasks.map((task) => (
                        <div key={task.id} className="d-flex align-items-center justify-content-between p-3 bg-light rounded-3 border border-light">
                          <div className="d-flex align-items-center gap-3">
                            <div className={`p-2 rounded-circle ${task.completed ? 'bg-success text-white' : 'bg-warning text-white'}`} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {task.completed ? <FaCheckCircle /> : <FaClock />}
                            </div>
                            <div>
                              <div className="fw-bold text-dark">{task.title}</div>
                              <div className="small text-muted">{task.subject} • {task.time}</div>
                            </div>
                          </div>
                          {!task.completed ? (
                            <button
                              className="btn btn-sm btn-outline-primary fw-bold"
                              onClick={() => handleMarkDone(task.id, task.completed)}
                            >
                              Mark Done
                            </button>
                          ) : (
                            <span className="badge bg-success-subtle text-success">Completed</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Subject Performance */}
              <div className="col-lg-4">
                <div className="glass-card p-4 h-100">
                  <h3 className="h5 fw-bold mb-4">Subject Mastery</h3>
                  <div className="d-flex flex-column gap-3">
                    {subjects.map((subject, idx) => (
                      <div key={idx}>
                        <div className="d-flex justify-content-between mb-1 small fw-bold">
                          <span>{subject.name}</span>
                          <span>{subject.progress}%</span>
                        </div>
                        <div className="progress" style={{ height: '6px' }}>
                          <div
                            className="progress-bar"
                            style={{
                              width: `${subject.progress}%`,
                              background: `var(--grad-primary)`
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                    {subjects.length === 0 && <p className="text-muted small">Start tasks to see progress.</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* AI Plans Section */}
            {aiPlans.length > 0 && (
              <div className="mt-5">
                <h3 className="h5 fw-bold mb-4">🤖 AI Generated Study Plans</h3>
                <div className="row g-4">
                  {aiPlans.map((plan) => (
                    <div key={plan.id} className="col-md-6 col-xl-4">
                      <div className="glass-card p-4 h-100">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <h4 className="h6 fw-bold mb-1">{plan.subject}</h4>
                            <span className="badge bg-light text-dark border">{plan.topic}</span>
                          </div>
                          <span className={`badge ${plan.priority === 'High' ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning'}`}>
                            {plan.priority}
                          </span>
                        </div>

                        <div className="small text-muted mb-3">
                          <FaClock className="me-1" /> {plan.hours} Hours
                        </div>

                        <div className="bg-light p-3 rounded-3 small mb-3" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                          <ReactMarkdown>{plan.plan_content?.substring(0, 150) + "..."}</ReactMarkdown>
                        </div>

                        <div className="d-flex justify-content-between">
                          <button className="btn btn-sm btn-link text-danger text-decoration-none p-0" onClick={() => handleDeletePlan(plan.id)}>
                            <FaTrash /> Delete
                          </button>
                          <button className="btn btn-sm btn-primary" onClick={() => navigate('/view-study-plan', { state: { plan } })}>
                            View Full Plan
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ANALYTICS VIEW */}
        {activeMenu === "analytics" && (
          <div className="animate__animated animate__fadeIn">
            <h2 className="h4 fw-bold mb-4">📊 My Analytics</h2>

            <div className="row g-4">
              {/* Weekly Progress Bar Chart */}
              <div className="col-lg-8">
                <div className="glass-card p-4">
                  <h3 className="h5 fw-bold mb-4">📈 Weekly Progress</h3>
                  {analytics?.weekly_progress && analytics.weekly_progress.length > 0 ? (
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
                <div className="glass-card p-4">
                  <h3 className="h5 fw-bold mb-4">📚 Subject Distribution</h3>
                  {subjects.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={subjects.map(s => ({ name: s.name, value: s.totalHours }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {subjects.map((entry, index) => (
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
              {analytics?.performance && (
                <div className="col-12">
                  <div className="glass-card p-4">
                    <h3 className="h5 fw-bold mb-4">🎯 Performance Overview</h3>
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
              )}
            </div>
          </div>
        )}
      </main>

      {/* AI PLANNER MODAL */}
      {showAIModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
          <div className="glass-card p-4 bg-white" style={{ width: "450px", maxWidth: "90%" }}>
            <h2 className="h4 fw-bold mb-4">🤖 Generate AI Plan</h2>

            <div className="mb-3">
              <label className="d-block small fw-bold text-muted mb-1">Subject</label>
              <input
                className="input-field"
                type="text"
                value={aiForm.subject}
                onChange={(e) => setAiForm({ ...aiForm, subject: e.target.value })}
                placeholder="e.g. Physics"
              />
            </div>

            <div className="mb-3">
              <label className="d-block small fw-bold text-muted mb-1">Topic</label>
              <input
                className="input-field"
                type="text"
                value={aiForm.topic}
                onChange={(e) => setAiForm({ ...aiForm, topic: e.target.value })}
                placeholder="e.g. Thermodynamics"
              />
            </div>

            <div className="row">
              <div className="col-6 mb-3">
                <label className="d-block small fw-bold text-muted mb-1">Priority</label>
                <select
                  className="input-field form-select"
                  value={aiForm.priority}
                  onChange={(e) => setAiForm({ ...aiForm, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div className="col-6 mb-3">
                <label className="d-block small fw-bold text-muted mb-1">Duration (Hours)</label>
                <input
                  className="input-field"
                  type="number"
                  value={aiForm.hours}
                  onChange={(e) => setAiForm({ ...aiForm, hours: parseFloat(e.target.value) })}
                  min="0.5" step="0.5"
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="btn-secondary"
                onClick={() => setShowAIModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleGenerateAIPlan}
                disabled={generatingAI}
              >
                {generatingAI ? "Generating..." : "Generate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

