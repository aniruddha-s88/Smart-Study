import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import SidebarLayout from "../components/SidebarLayout";
import {
  FaBook,
  FaClock,
  FaCalendarAlt,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaGraduationCap,
} from "react-icons/fa";

export default function StudyPlans() {
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    topic: "",
    hours: "",
    study_date: "",
    study_time: "",
  });
  const [saving, setSaving] = useState(false);
  const API_URL = "http://127.0.0.1:8000";
  const navigate = useNavigate();

  const student = JSON.parse(localStorage.getItem("student"))?.student;

  const loadTasks = () => {
    if (!student) return;
    axios
      .get(`${API_URL}/tasks/${student.register_no}`)
      .then((res) => setTasks(res.data))
      .catch(() => alert("Failed to load tasks"));
  };

  useEffect(() => {
    if (!student) return navigate("/login");
    loadTasks();
  }, [student, navigate]);

  // Build current week days (Mon-Sun)
  const weekDays = useMemo(() => {
    const today = new Date();
    const day = today.getDay(); // 0 Sun ... 6 Sat
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const iso = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const dateNum = d.getDate();
      return { iso, label, dateNum };
    });
  }, []);

  useEffect(() => {
    if (weekDays.length) {
      const todayIso = new Date().toISOString().split("T")[0];
      const existsToday = weekDays.find((d) => d.iso === todayIso);
      setSelectedDate(existsToday ? todayIso : weekDays[0].iso);
    }
  }, [weekDays]);

  const tasksForSelected = useMemo(() => {
    if (!selectedDate) return [];
    return tasks
      .filter((p) => p.study_date === selectedDate)
      .sort((a, b) => (a.study_time || "").localeCompare(b.study_time || ""));
  }, [tasks, selectedDate]);

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    const { subject, topic, hours, study_date, study_time } = form;
    if (!subject || !topic || !hours || !study_date || !study_time) {
      alert("Please fill all fields");
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API_URL}/tasks`, {
        student_register_no: student.register_no,
        subject: subject.trim(),
        topic: topic.trim(),
        hours: parseFloat(hours),
        study_date,
        study_time,
      });
      setForm({
        subject: "",
        topic: "",
        hours: "",
        study_date: "",
        study_time: "",
      });
      setFormOpen(false);
      loadTasks();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Failed to add task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SidebarLayout active="tasks">
      <div className="top-bar mb-4">
        <div className="d-flex justify-content-between align-items-center w-100">
          <div>
            <h1 className="h3 fw-bold mb-1">Study Plan</h1>
            <p className="text-muted mb-0">Manage your weekly schedule.</p>
          </div>
          <button className="btn btn-primary d-flex align-items-center gap-2 shadow-sm" onClick={() => setFormOpen((p) => !p)}>
            {formOpen ? <><FaTimes /> Close</> : <><FaPlus /> Add Task</>}
          </button>
        </div>
      </div>

      {/* Form Section */}
      {formOpen && (
        <div className="glass-card p-4 mb-4 animate__animated animate__fadeInDown">
          <h4 className="h6 fw-bold mb-4 d-flex align-items-center gap-2 text-primary border-bottom pb-2">
            <FaPlus className="small" /> Add New Task
          </h4>
          <form onSubmit={handleAddTask}>
            <div className="row g-4">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Subject</label>
                <select
                  className="input-field form-select"
                  name="subject"
                  value={form.subject}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">-- Select Subject --</option>
                  <option>Mathematics</option>
                  <option>Science</option>
                  <option>English</option>
                  <option>Social Studies</option>
                  <option>Tamil</option>
                  <option>Computer Science</option>
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Biology</option>
                  <option>History</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Topic</label>
                <input
                  className="input-field"
                  name="topic"
                  value={form.topic}
                  onChange={handleFormChange}
                  placeholder="e.g. Algebra"
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Hours</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  className="input-field"
                  name="hours"
                  value={form.hours}
                  onChange={handleFormChange}
                  placeholder="e.g. 1.5"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Date</label>
                <input
                  type="date"
                  className="input-field"
                  name="study_date"
                  value={form.study_date}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Start Time</label>
                <input
                  type="time"
                  className="input-field"
                  name="study_time"
                  value={form.study_time}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button
                  type="submit"
                  className="btn btn-primary w-100 justify-content-center py-2 shadow-sm d-flex align-items-center gap-2"
                  disabled={saving}
                >
                  {saving ? <><FaClock className="spinner-border spinner-border-sm" /> Saving...</> : <><FaCheckCircle /> Save Task</>}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Week & Tasks */}
      <div className="glass-card p-4">
        {/* Date Selector Row */}
        <div className="d-flex justify-content-between overflow-auto gap-2 mb-4 pb-3 border-bottom">
          {weekDays.map((d) => (
            <button
              key={d.iso}
              onClick={() => setSelectedDate(d.iso)}
              className={`btn flex-fill d-flex flex-column align-items-center justify-content-center p-3 rounded-4 border-0 transition-all ${selectedDate === d.iso ? 'bg-primary text-white shadow-md transform-scale' : 'bg-light text-muted hover-bg-gray'}`}
              style={{ minWidth: 80, height: 85 }}
            >
              <span className={`small fw-bold text-uppercase mb-1 ${selectedDate === d.iso ? 'text-white-50' : 'text-muted'}`}>{d.label}</span>
              <span className="h4 mb-0 fw-bold">{d.dateNum}</span>
            </button>
          ))}
        </div>

        {/* Schedule Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center gap-2">
            <FaCalendarAlt className="text-primary" />
            <h4 className="h6 fw-bold mb-0 text-dark">
              {new Date(selectedDate || weekDays[0]?.iso || Date.now()).toLocaleDateString("en-US", { weekday: "long" })}'s Schedule
            </h4>
          </div>
          <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle px-3 py-2 rounded-pill">
            {tasksForSelected.length} {tasksForSelected.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {/* Task List */}
        <div className="d-flex flex-column gap-3">
          {tasksForSelected.length === 0 ? (
            <div className="text-center py-5 text-muted bg-light rounded-4 border border-dashed">
              <div className="mb-3 p-3 bg-white rounded-circle d-inline-block shadow-sm">
                <FaCalendarAlt className="text-muted opacity-50" size={24} />
              </div>
              <h6 className="fw-bold text-dark">No tasks scheduled</h6>
              <p className="mb-0 small">Enjoy your free time or add a new task!</p>
            </div>
          ) : (
            tasksForSelected.map((task) => (
              <div key={task.id} className="d-flex align-items-center justify-content-between p-4 bg-white rounded-4 border shadow-hover transition-all">
                <div className="d-flex align-items-center gap-4">
                  <div className={`p-3 rounded-circle d-flex align-items-center justify-content-center shadow-sm ${task.completed ? 'bg-success text-white' : 'bg-primary-subtle text-primary'}`} style={{ width: 50, height: 50 }}>
                    {task.completed ? <FaCheckCircle size={20} /> : <FaBook size={20} />}
                  </div>
                  <div>
                    <div className="fw-bold text-dark h6 mb-1">{task.topic}</div>
                    <div className="small text-muted d-flex align-items-center gap-3">
                      <span className="d-flex align-items-center gap-1"><FaGraduationCap className="text-muted" /> {task.subject}</span>
                      <span className="d-flex align-items-center gap-1"><FaClock className="text-muted" /> {task.hours} hrs</span>
                      <span className="badge bg-light text-muted border">{task.study_time}</span>
                    </div>
                  </div>
                </div>
                {task.completed ? (
                  <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill">Completed</span>
                ) : (
                  <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-3 py-2 rounded-pill">Pending</span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

    </SidebarLayout>
  );
}
