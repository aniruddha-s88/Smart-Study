import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { FaSpinner, FaEdit, FaCheckCircle, FaTimesCircle, FaYoutube, FaFire, FaLightbulb, FaBrain, FaListUl, FaArrowLeft, FaBookOpen } from "react-icons/fa";
import SidebarLayout from "../components/SidebarLayout";
import "../App.css";
import ReactMarkdown from 'react-markdown';

export default function ViewStudyPlan() {
  const navigate = useNavigate();
  const location = useLocation();
  const API_URL = "http://127.0.0.1:8000";
  const student = JSON.parse(localStorage.getItem("student"))?.student;

  // Helper to handle both direct parsed plans and DB records with stringified content
  const normalizePlan = (rawPlan) => {
    if (!rawPlan) return null;
    // If it has plan_content as string (from DB/StudentPortal), parse it
    if (rawPlan.plan_content && typeof rawPlan.plan_content === 'string') {
      try {
        const parsed = JSON.parse(rawPlan.plan_content);
        // Merge, favoring parsed content structure but keeping ID
        return { ...parsed, id: rawPlan.id, subject: rawPlan.subject || parsed.subject };
      } catch (e) {
        // Expected for legacy plans (Markdown content)
        // console.debug("Legacy plan detected, using markdown view"); 
        return rawPlan;
      }
    }
    return rawPlan;
  };

  const [plan, setPlan] = useState(normalizePlan(location.state?.plan) || null);
  const [planId, setPlanId] = useState(location.state?.planId || location.state?.plan?.id || null);
  const [loading, setLoading] = useState(false);
  const [critique, setCritique] = useState(null);
  const [improvedPlan, setImprovedPlan] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");

  const [streak, setStreak] = useState(
    parseInt(localStorage.getItem("studyStreak")) || 0
  );
  const [lastWatchedDate, setLastWatchedDate] = useState(
    localStorage.getItem("lastWatchedDate") || null
  );

  useEffect(() => {
    if (!student) {
      navigate("/login");
      return;
    }

    if (!plan) {
      const savedPlan = localStorage.getItem("generatedPlan");
      const savedPlanId = localStorage.getItem("planId");
      if (savedPlan) {
        setPlan(JSON.parse(savedPlan));
        setPlanId(savedPlanId);
      } else {
        navigate("/generate-study-plan");
      }
    }

    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .split("T")[0];

    if (
      lastWatchedDate &&
      lastWatchedDate !== today &&
      lastWatchedDate !== yesterday
    ) {
      setStreak(0);
      localStorage.setItem("studyStreak", 0);
    }
  }, [student, navigate, plan, lastWatchedDate]);

  if (!plan || !student) {
    return (
      <SidebarLayout active="study-plan">
        <div className="d-flex align-items-center justify-content-center h-100">
          <FaSpinner className="spinner-border text-primary" />
        </div>
      </SidebarLayout>
    );
  }

  const handleVideoWatched = () => {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .split("T")[0];

    if (lastWatchedDate === today) return;

    let newStreak = streak;

    if (lastWatchedDate === yesterday) {
      newStreak = streak + 1;
    } else {
      newStreak = 1;
    }

    setStreak(newStreak);
    setLastWatchedDate(today);

    localStorage.setItem("studyStreak", newStreak);
    localStorage.setItem("lastWatchedDate", today);
  };

  const handleCritique = async () => {
    if (!planId) {
      alert("Plan ID not found. Please regenerate the plan.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/critique-study-plan`, {
        plan_id: parseInt(planId),
        student_register_no: student.register_no,
      });
      setCritique(response.data);
    } catch (error) {
      console.error("Error critiquing plan:", error);
      alert(error.response?.data?.detail || "Failed to critique plan.");
    } finally {
      setLoading(false);
    }
  };

  const handleImprove = async () => {
    if (!planId) {
      alert("Plan ID not found. Please regenerate the plan.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/improve-study-plan`, {
        plan_id: parseInt(planId),
        student_register_no: student.register_no,
      });
      setImprovedPlan(response.data.improved_plan);
      setPlan(response.data.improved_plan);
      setPlanId(response.data.improved_plan_id);
      localStorage.setItem("generatedPlan", JSON.stringify(response.data.improved_plan));
      localStorage.setItem("planId", response.data.improved_plan_id);
      alert("Plan improved successfully! Changes: " + response.data.improvements_made.join(", "));
    } catch (error) {
      console.error("Error improving plan:", error);
      alert(error.response?.data?.detail || "Failed to improve plan.");
    } finally {
      setLoading(false);
    }
  };

  const handlePartialUpdate = async (editType, newValue, editContext = null) => {
    if (!planId) {
      alert("Plan ID not found. Please regenerate the plan.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/update-plan-partial`, {
        plan_id: parseInt(planId),
        student_register_no: student.register_no,
        edit_type: editType,
        new_value: newValue,
        edit_context: editContext,
      });
      setPlan(response.data.updated_plan);
      setPlanId(response.data.updated_plan_id);
      localStorage.setItem("generatedPlan", JSON.stringify(response.data.updated_plan));
      localStorage.setItem("planId", response.data.updated_plan_id);
      setEditing(null);
    } catch (error) {
      console.error("Error updating plan:", error);
      alert(error.response?.data?.detail || "Failed to update plan.");
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (type, currentValue) => {
    setEditing(type);
    setEditValue(currentValue);
  };

  const cancelEditing = () => {
    setEditing(null);
    setEditValue("");
  };

  const saveEdit = () => {
    if (!editValue.trim()) {
      alert("Please enter a value");
      return;
    }

    let editType = "";
    let editContext = null;

    if (editing === "duration") editType = "duration";
    else if (editing === "difficulty") editType = "difficulty";
    else if (editing === "topic") editType = "topic";

    handlePartialUpdate(editType, editValue, editContext);
  };

  const handleTakeQuiz = async () => {
    if (!plan) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/generate-quiz-from-topic`, {
        subject: plan.subject || "General",
        topic: plan.goal || plan.topic || "General Review",
        level: plan.background_knowledge || plan.priority || "Intermediate",
        num_questions: 5
      });
      navigate("/quiz-from-summary", {
        state: {
          questions: response.data.questions,
          subject: plan.subject || "General",
          topic: plan.goal || plan.topic || "General Review"
        }
      });
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert(error.response?.data?.detail || "Failed to generate quiz.");
    } finally {
      setLoading(false);
    }
  };

  // Check if we have structure data or need to fallback to markdown
  const isStructuredPlan = plan && plan.weekly_goals && Array.isArray(plan.weekly_goals);

  return (
    <SidebarLayout active="study-plan">
      <div className="top-bar mb-4">
        <div className="d-flex align-items-center gap-3">
          <button onClick={() => navigate("/student-portal")} className="btn btn-light rounded-circle shadow-sm p-2" style={{ width: 40, height: 40 }}>
            <FaArrowLeft />
          </button>
          <div>
            <h1 className="h3 fw-bold mb-1">Your Study Plan</h1>
            <p className="text-muted mb-0">AI-generated Roadmap</p>
          </div>
        </div>

        {/* Streak Badge */}
        <div className="d-flex align-items-center gap-2 px-3 py-2 bg-rose-light text-danger rounded-pill fw-bold border border-danger-subtle shimmer">
          <FaFire /> {streak} Day Streak
        </div>
      </div>

      {/* Action Buttons */}
      <div className="d-flex justify-content-end gap-2 mb-4">
        <button className="btn-success shadow-sm btn-random-quiz" onClick={handleTakeQuiz} disabled={loading}>
          {loading ? <FaSpinner className="spinner-border spinner-border-sm" /> : <><FaBrain className="me-2" /> Random Quiz</>}
        </button>

      </div>

      {/* Plan Overview Card */}
      <div className="glass-card p-4 mb-4">
        <h4 className="h6 fw-bold mb-3 text-muted text-uppercase small ls-1">Plan Overview</h4>
        <div className="row g-4">
          <div className="col-md-4">
            <div className="p-3 bg-light rounded-3 border h-100">
              <label className="small fw-bold text-muted mb-1">Subject</label>
              <div className="d-flex align-items-center justify-content-between">
                {editing === "topic" ? (
                  <div className="d-flex gap-2 w-100">
                    <input className="input-field py-1 px-2" value={editValue} onChange={e => setEditValue(e.target.value)} />
                    <button className="btn btn-sm btn-success" onClick={saveEdit}><FaCheckCircle /></button>
                    <button className="btn btn-sm btn-danger" onClick={cancelEditing}><FaTimesCircle /></button>
                  </div>
                ) : (
                  <>
                    <span className="fw-bold fs-5 text-dark">{plan.subject}</span>
                    {isStructuredPlan && (
                      <FaEdit className="text-muted cursor-pointer hover-primary" onClick={() => startEditing("topic", plan.subject)} />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 bg-light rounded-3 border h-100">
              <label className="small fw-bold text-muted mb-1">Goal</label>
              <div className="fw-bold fs-6 text-dark">{plan.goal || plan.topic || "General Study"}</div>
            </div>
          </div>

          <div className="col-md-2">
            <div className="p-3 bg-light rounded-3 border h-100">
              <label className="small fw-bold text-muted mb-1">Duration</label>
              <div className="d-flex align-items-center justify-content-between">
                {/* Only show edit if structured, otherwise just show static or unknown */}
                {isStructuredPlan ? (
                  editing === "duration" ? (
                    <div className="d-flex gap-2 w-100">
                      <input className="input-field py-1 px-2" type="number" value={editValue} onChange={e => setEditValue(e.target.value)} />
                      <button className="btn btn-sm btn-success" onClick={saveEdit}><FaCheckCircle /></button>
                    </div>
                  ) : (
                    <>
                      <span className="fw-bold fs-5 text-dark">{plan.duration_weeks} <span className="fs-6 fw-normal text-muted">weeks</span></span>
                      <FaEdit className="text-muted cursor-pointer hover-primary" onClick={() => startEditing("duration", plan.duration_weeks)} />
                    </>
                  )
                ) : (
                  <span className="fw-bold fs-5 text-dark">{plan.hours || "?"} <span className="fs-6 fw-normal text-muted">hours</span></span>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-2">
            <div className="p-3 bg-light rounded-3 border h-100">
              <label className="small fw-bold text-muted mb-1">Level</label>
              {isStructuredPlan ? (
                <div className="d-flex align-items-center justify-content-between">
                  {editing === "difficulty" ? (
                    <div className="d-flex gap-2 w-100">
                      <select className="input-field py-1 px-2" value={editValue} onChange={e => setEditValue(e.target.value)}>
                        <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                      </select>
                      <button className="btn btn-sm btn-success" onClick={saveEdit}><FaCheckCircle /></button>
                    </div>
                  ) : (
                    <>
                      <span className="fw-bold fs-5 text-dark">{plan.background_knowledge || "Beginner"}</span>
                      <FaEdit className="text-muted cursor-pointer hover-primary" onClick={() => startEditing("difficulty", plan.background_knowledge || "Beginner")} />
                    </>
                  )}
                </div>
              ) : (
                <span className="fw-bold fs-5 text-dark">{plan.priority || "Medium"}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Critique Alert */}
      {critique && (
        <div className={`p-4 rounded-3 border mb-4 animate__animated animate__fadeIn ${critique.is_plan_acceptable ? "bg-success-subtle border-success text-success-emphasis" : "bg-warning-subtle border-warning text-warning-emphasis"}`}>
          <h5 className="fw-bold mb-3">📊 Critique Results</h5>
          <p><strong>Assessment:</strong> {critique.overall_assessment}</p>

          {critique.issues_found && critique.issues_found.length > 0 && (
            <div className="mt-3 bg-white bg-opacity-50 p-3 rounded">
              <strong className="d-block mb-2">Issues Found:</strong>
              <ul className="mb-0 ps-3">
                {critique.issues_found.map((issue, idx) => (
                  <li key={idx} className="mb-2">
                    <span className="fw-bold">{issue.location}:</span> {issue.description} <br />
                    <small className="text-muted">Fix: {issue.recommended_fix}</small>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!isStructuredPlan ? (
        // Fallback for Markdown Plans
        <div className="glass-card p-4">
          <h4 className="h5 fw-bold mb-4 d-flex align-items-center gap-2"><FaBookOpen className="text-primary" /> Study Plan Details</h4>
          <div className="markdown-content bg-white p-3 rounded-3 border">
            <ReactMarkdown>{plan.plan_content}</ReactMarkdown>
          </div>
        </div>
      ) : (
        <>
          {/* Weekly Goals */}
          <div className="glass-card p-4 mb-4">
            <h4 className="h5 fw-bold mb-4 d-flex align-items-center gap-2"><FaListUl className="text-primary" /> Weekly Roadmap</h4>
            <div className="d-flex flex-column gap-3">
              {plan.weekly_goals?.map((week, idx) => (
                <div key={idx} className="p-3 bg-white rounded-3 border shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary rounded-pill">Week {week.week}</span>
                    <span className="badge bg-light text-muted border">{week.assessment_method}</span>
                  </div>
                  <h5 className="h6 fw-bold mb-2">{week.goal_description}</h5>
                  <ul className="small text-muted mb-0 ps-3">
                    {week.learning_outcomes?.map((outcome, oIdx) => (
                      <li key={oIdx}>{outcome}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Tasks */}
          <div className="glass-card p-4 mb-4">
            <h4 className="h5 fw-bold mb-4 d-flex align-items-center gap-2"><FaCheckCircle className="text-success" /> Daily Action Plan</h4>
            <div className="row g-4">
              {plan.daily_tasks?.map((task, idx) => (
                <div key={idx} className="col-lg-6">
                  <div className="card h-100 border-0 shadow-sm bg-light">
                    <div className="card-header bg-white border-bottom fw-bold d-flex justify-content-between align-items-center py-3">
                      <span>Day {task.day} • {task.date}</span>
                      <span className="badge bg-info-subtle text-info border border-info-subtle">{task.bloom_taxonomy_level}</span>
                    </div>
                    <div className="card-body">
                      <p className="small text-muted mb-3"><strong>Objective:</strong> {task.learning_objective}</p>
                      <ul className="list-group list-group-flush small bg-transparent mb-3">
                        {task.tasks?.map((t, tIdx) => (
                          <li key={tIdx} className="list-group-item bg-transparent px-0 py-1 border-0 d-flex align-items-start gap-2">
                            <FaCheckCircle className="text-success mt-1 flex-shrink-0" size={12} />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="d-flex flex-wrap gap-2 mt-auto">
                        {task.youtube_search_query && (
                          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(task.youtube_search_query)}`}
                            target="_blank" rel="noopener noreferrer"
                            className="btn btn-sm btn-danger d-flex align-items-center gap-2 shadow-sm"
                            title="Open search in YouTube"
                          >
                            <FaYoutube /> Watch Video
                          </a>
                        )}
                        <button className="btn btn-sm btn-outline-success d-flex align-items-center gap-2" onClick={handleVideoWatched}>
                          <FaCheckCircle /> Mark Complete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strategies & Tips Grid */}
          <div className="row g-4">
            <div className="col-md-6">
              <div className="glass-card p-4 h-100">
                <h4 className="h6 fw-bold mb-3 d-flex align-items-center gap-2 text-warning"><FaBrain /> Metacognitive Strategies</h4>
                <ul className="small text-muted ps-3 mb-0">
                  {plan.metacognitive_strategies?.map((s, idx) => (
                    <li key={idx} className="mb-2">{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-md-6">
              <div className="glass-card p-4 h-100">
                <h4 className="h6 fw-bold mb-3 d-flex align-items-center gap-2 text-info"><FaLightbulb /> Study Tips</h4>
                <ul className="small text-muted ps-3 mb-0">
                  {plan.study_tips?.map((t, idx) => (
                    <li key={idx} className="mb-2">{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

    </SidebarLayout>
  );
}

