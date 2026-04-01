import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  FaCalendar,
  FaClock,
  FaBook,
  FaCheckCircle,
  FaChartLine,
  FaLightbulb,
  FaUser,
  FaPlus,
  FaChevronLeft,
  FaChevronRight,
  FaStar,
} from "react-icons/fa";

export default function StudyPlanCalendar() {
  const navigate = useNavigate();
  const location = useLocation();
  const API_URL = "http://127.0.0.1:8000";
  const student = JSON.parse(localStorage.getItem("student"))?.student;

  const [plan, setPlan] = useState(location.state?.plan || null);
  const [planId, setPlanId] = useState(location.state?.planId || null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!student) {
      navigate("/login");
      return;
    }

    // Load plan from localStorage if not present
    if (!plan) {
      const savedPlan = localStorage.getItem("generatedPlan");
      const savedPlanId = localStorage.getItem("planId");
      if (savedPlan) {
        setPlan(JSON.parse(savedPlan));
        setPlanId(savedPlanId);
      } else {
        navigate("/generate-study-plan");
        return;
      }
    }

    // Convert daily tasks to calendar format
    if (plan && plan.daily_tasks) {
      const formattedTasks = plan.daily_tasks.map((task, idx) => {
        let taskDate = null;
        if (task.date) {
          // Handle both date strings and Date objects
          taskDate = typeof task.date === 'string' ? new Date(task.date) : task.date;
          if (isNaN(taskDate.getTime())) {
            // If date parsing fails, try to create a date from day number
            const today = new Date();
            today.setDate(today.getDate() + (task.day || idx));
            taskDate = today;
          }
        } else {
          // Default to today + day number
          const today = new Date();
          today.setDate(today.getDate() + (task.day || idx));
          taskDate = today;
        }
        
        return {
          id: idx + 1,
          title: task.tasks && task.tasks.length > 0 ? task.tasks[0] : "Study Session",
          subject: plan.subject,
          time: formatTimeFromDate(taskDate),
          date: taskDate.toISOString().split("T")[0],
          completed: false,
          learningObjective: task.learning_objective,
          youtubeQuery: task.youtube_search_query,
          allTasks: task.tasks || [],
        };
      });
      setTasks(formattedTasks);
    }
  }, [student, navigate, plan]);

  const formatTimeFromDate = (date) => {
    if (!date || isNaN(date.getTime())) return "9:00 AM";
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  const getWeekDates = (date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startOfWeek);
      currentDate.setDate(startOfWeek.getDate() + i);
      week.push(currentDate);
    }
    return week;
  };

  const weekDates = getWeekDates(currentWeek);
  const selectedDateStr = selectedDate.toISOString().split("T")[0];
  const selectedDayTasks = tasks.filter(task => {
    if (!task.date) return false;
    const taskDate = new Date(task.date).toISOString().split("T")[0];
    return taskDate === selectedDateStr;
  });

  const formatDayName = (date) => {
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const formatDayNumber = (date) => {
    return date.getDate();
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const handlePrevWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() - 7);
    setCurrentWeek(newWeek);
  };

  const handleNextWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + 7);
    setCurrentWeek(newWeek);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const toggleTaskComplete = (taskId) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("student");
    navigate("/");
  };

  if (!plan || !student) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F8F9FA", fontFamily: "'Inter', sans-serif" }}>
      {/* Navigation Bar */}
      <nav style={{
        background: "white",
        padding: "1rem 2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        position: "sticky",
        top: 0,
        zIndex: 1000
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            width: "32px",
            height: "32px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "bold"
          }}>
            ⭐
          </div>
          <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#2D3748" }}>
            StudyBuddy
          </span>
        </div>

        <div style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              background: "transparent",
              border: "none",
              color: "#4A5568",
              fontWeight: "500",
              cursor: "pointer",
              fontSize: "1rem",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            <FaChartLine /> Dashboard
          </button>
          <button
            onClick={() => navigate("/study-plans")}
            style={{
              background: "transparent",
              border: "none",
              color: "#4A5568",
              fontWeight: "500",
              cursor: "pointer",
              fontSize: "1rem",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            <FaBook /> Subjects
          </button>
          <button
            onClick={() => navigate("/upload")}
            style={{
              background: "transparent",
              border: "none",
              color: "#4A5568",
              fontWeight: "500",
              cursor: "pointer",
              fontSize: "1rem",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            <FaLightbulb /> Quiz
          </button>
          <button
            onClick={() => navigate("/study-plan-calendar")}
            style={{
              background: "transparent",
              border: "none",
              color: "#FF6B6B",
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "1rem",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            <FaCalendar /> Study Plan
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            onClick={handleLogout}
            style={{
              background: "transparent",
              border: "none",
              color: "#4A5568",
              cursor: "pointer",
              fontSize: "1.5rem"
            }}
          >
            <FaUser />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#2D3748", display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <FaCalendar style={{ color: "#FF6B6B", fontSize: "2rem" }} /> Study Plan
            </h1>
            <p style={{ fontSize: "1rem", color: "#718096" }}>Your personalized weekly schedule</p>
          </div>
          <button
            onClick={() => navigate("/generate-study-plan")}
            style={{
              background: "#FF6B6B",
              color: "white",
              border: "none",
              padding: "0.75rem 1.5rem",
              borderRadius: "12px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "1rem"
            }}
          >
            <FaPlus /> Add Task
          </button>
        </div>

        {/* Weekly Calendar */}
        <div style={{
          background: "white",
          padding: "2rem",
          borderRadius: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          marginBottom: "2rem"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <button
              onClick={handlePrevWeek}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "1.25rem",
                color: "#4A5568"
              }}
            >
              <FaChevronLeft />
            </button>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#2D3748" }}>This Week</h3>
            <button
              onClick={handleNextWeek}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "1.25rem",
                color: "#4A5568"
              }}
            >
              <FaChevronRight />
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1rem" }}>
            {weekDates.map((date, idx) => {
              const dayName = formatDayName(date);
              const dayNumber = formatDayNumber(date);
              const isSelectedDay = isSelected(date);
              const isTodayDay = isToday(date);
              const dayTasks = tasks.filter(task => {
                if (!task.date) return false;
                const taskDate = new Date(task.date).toISOString().split("T")[0];
                const dateStr = date.toISOString().split("T")[0];
                return taskDate === dateStr;
              });

              return (
                <button
                  key={idx}
                  onClick={() => handleDateSelect(date)}
                  style={{
                    background: isSelectedDay ? "#FF6B6B" : isTodayDay ? "#FFF5F5" : "#F7FAFC",
                    color: isSelectedDay ? "white" : "#2D3748",
                    border: "none",
                    padding: "1.5rem 1rem",
                    borderRadius: "16px",
                    cursor: "pointer",
                    fontWeight: isSelectedDay ? "bold" : "500",
                    fontSize: "0.875rem",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s ease",
                    boxShadow: isSelectedDay ? "0 4px 12px rgba(255,107,107,0.3)" : "none"
                  }}
                >
                  <span style={{ fontSize: "0.75rem", opacity: 0.8 }}>{dayName}</span>
                  <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{dayNumber}</span>
                  {dayTasks.length > 0 && (
                    <span style={{
                      fontSize: "0.75rem",
                      background: isSelectedDay ? "rgba(255,255,255,0.2)" : "#FF6B6B",
                      color: isSelectedDay ? "white" : "white",
                      padding: "0.25rem 0.5rem",
                      borderRadius: "8px"
                    }}>
                      {dayTasks.length} task{dayTasks.length > 1 ? "s" : ""}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Schedule */}
        <div style={{
          background: "white",
          padding: "2rem",
          borderRadius: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          marginBottom: "2rem"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#2D3748", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FaClock style={{ color: "#4ECDC4" }} /> {formatDayName(selectedDate)}'s Schedule
            </h3>
            <span style={{ fontSize: "0.875rem", color: "#718096", fontWeight: "600" }}>
              {selectedDayTasks.length} task{selectedDayTasks.length !== 1 ? "s" : ""}
            </span>
          </div>

          {selectedDayTasks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {selectedDayTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    background: "#F0FDF4",
                    padding: "1.5rem",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "1rem",
                    border: "1px solid #D1FAE5"
                  }}
                >
                  <div
                    onClick={() => toggleTaskComplete(task.id)}
                    style={{
                      fontSize: "1.5rem",
                      color: task.completed ? "#2ECC71" : "#CBD5E0",
                      cursor: "pointer",
                      marginTop: "0.25rem"
                    }}
                  >
                    {task.completed ? <FaCheckCircle /> : <div style={{ width: "24px", height: "24px", border: "2px solid #CBD5E0", borderRadius: "50%" }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{
                      margin: 0,
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: task.completed ? "#718096" : "#2D3748",
                      textDecoration: task.completed ? "line-through" : "none",
                      marginBottom: "0.5rem"
                    }}>
                      {task.title}
                    </h4>
                    <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
                      <span style={{ fontSize: "0.875rem", color: "#718096", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <FaBook /> {task.subject}
                      </span>
                      <span style={{ fontSize: "0.875rem", color: "#718096", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <FaClock /> {task.time}
                      </span>
                    </div>
                    {task.learningObjective && (
                      <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.875rem", color: "#4A5568" }}>
                        {task.learningObjective}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "3rem", color: "#718096" }}>
              <p style={{ fontSize: "1rem" }}>No tasks scheduled for this day.</p>
              <button
                onClick={() => navigate("/generate-study-plan")}
                style={{
                  marginTop: "1rem",
                  background: "#FF6B6B",
                  color: "white",
                  border: "none",
                  padding: "0.75rem 1.5rem",
                  borderRadius: "12px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Add Task
              </button>
            </div>
          )}
        </div>

        {/* Daily Reminder */}
        <div style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "1.5rem",
          borderRadius: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          color: "white"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <FaStar style={{ fontSize: "1.5rem" }} />
            <div>
              <h4 style={{ margin: 0, fontSize: "1.125rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
                Daily Reminder
              </h4>
              <p style={{ margin: 0, fontSize: "0.875rem", opacity: 0.9 }}>
                You'll receive notifications 15 minutes before each study session. Stay focused! 💪
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

