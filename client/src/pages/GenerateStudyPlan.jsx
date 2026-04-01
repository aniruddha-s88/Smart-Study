import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaInfoCircle, FaSpinner, FaLightbulb, FaMagic, FaBookOpen } from "react-icons/fa";
import SidebarLayout from "../components/SidebarLayout";
import "../App.css";

export default function GenerateStudyPlan() {
  const navigate = useNavigate();
  const API_URL = "http://127.0.0.1:8000";
  const student = JSON.parse(localStorage.getItem("student"))?.student;

  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const savedStreak = parseInt(localStorage.getItem("streak") || "0");
    const lastUpdated = localStorage.getItem("streakDate");
    const today = new Date().toDateString();

    if (!lastUpdated) {
      localStorage.setItem("streakDate", today);
      setStreak(savedStreak);
      return;
    }

    if (lastUpdated !== today) {
      const watchedToday = localStorage.getItem("watchedToday");
      if (watchedToday !== "yes") {
        localStorage.setItem("streak", "0");
        setStreak(0);
      }
      localStorage.setItem("watchedToday", "no");
      localStorage.setItem("streakDate", today);
    } else {
      setStreak(savedStreak);
    }
  }, []);

  const [formData, setFormData] = useState({
    subject: "",
    goal: "",
    available_time: "",
    background_knowledge: "",
  });

  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [infoData, setInfoData] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);

  if (!student) {
    navigate("/login");
    return null;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleInfoClick = async (knowledgeLevel) => {
    if (!knowledgeLevel) return;
    setLoadingInfo(true);
    setShowInfo(true);

    try {
      const response = await axios.post(`${API_URL}/explain-background-knowledge`, {
        knowledge_level: knowledgeLevel,
      });
      setInfoData(response.data);
    } catch (error) {
      console.error("Error fetching explanation:", error);
      setInfoData({
        explanation: "Unable to load explanation. Please try again.",
        what_it_means: "",
      });
    } finally {
      setLoadingInfo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const subject = formData.subject?.trim();
    const goal = formData.goal?.trim();
    const available_time = formData.available_time?.trim();
    const background_knowledge = formData.background_knowledge?.trim();

    if (!subject || !goal || !available_time || !background_knowledge) {
      alert("Please fill all fields!");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/generate-study-plan`, {
        student_register_no: student.register_no,
        subject,
        goal,
        available_time,
        background_knowledge,
      });

      localStorage.setItem("generatedPlan", JSON.stringify(response.data.study_plan));
      localStorage.setItem("planId", response.data.plan_id);

      navigate("/view-study-plan", {
        state: { plan: response.data.study_plan, planId: response.data.plan_id },
      });
    } catch (error) {
      console.error("Error generating plan:", error);
      alert(error.response?.data?.detail || "Failed to generate study plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout active="ai-planner">
      <div className="top-bar mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">AI Study Planner</h1>
          <p className="text-muted mb-0">Create a personalized roadmap for your goals.</p>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8 animate__animated animate__fadeInUp">
          <div className="glass-card p-4 mb-4">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="p-3 bg-primary bg-opacity-10 text-primary rounded-circle">
                <FaMagic size={24} />
              </div>
              <div>
                <h2 className="h5 fw-bold mb-0">Generate Your Plan</h2>
                <p className="small text-muted mb-0">Tell us what you want to learn.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Subject</label>
                  <select
                    className="input-field form-select"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  >
                    <option value="">-- Select Subject --</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="English">English</option>
                    <option value="Social Studies">Social Studies</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="History">History</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Available Time</label>
                  <input
                    className="input-field"
                    name="available_time"
                    value={formData.available_time}
                    onChange={handleChange}
                    placeholder="e.g. 2 hours/day"
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-muted">Learning Goal</label>
                  <textarea
                    className="input-field"
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                    rows="3"
                    placeholder="e.g., Master quadratic equations, Understand photosynthesis..."
                    required
                    style={{ resize: 'none', height: 100 }}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-muted d-flex align-items-center gap-2">
                    Background Knowledge
                    <FaInfoCircle
                      className="text-primary cursor-pointer"
                      onClick={() => handleInfoClick(formData.background_knowledge)}
                      title="Click for explanation"
                    />
                  </label>
                  <select
                    className="input-field form-select"
                    name="background_knowledge"
                    value={formData.background_knowledge}
                    onChange={handleChange}
                    required
                  >
                    <option value="">-- Select Level --</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>

                  {/* Info Box */}
                  {showInfo && infoData && (
                    <div className="mt-3 p-3 bg-info-subtle text-info-emphasis rounded-3 border border-info-subtle small animate__animated animate__fadeIn">
                      {loadingInfo ? (
                        <div className="d-flex align-items-center gap-2">
                          <FaSpinner className="spinner-border spinner-border-sm" /> Loading...
                        </div>
                      ) : (
                        <>
                          <strong>What it means:</strong> {infoData.explanation} <br />
                          {infoData.what_it_means && <span><strong>Scope:</strong> {infoData.what_it_means}</span>}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-2">
                <button type="submit" className="btn-primary w-100 justify-content-center py-3" disabled={loading}>
                  {loading ? (
                    <><FaSpinner className="spinner-border spinner-border-sm me-2" /> Generating Plan...</>
                  ) : (
                    <><FaMagic className="me-2" /> Generate Study Plan</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="col-lg-4 animate__animated animate__fadeInUp animate__delay-1s">
          <div className="glass-card p-4 h-100">
            <h5 className="h6 fw-bold mb-3 d-flex align-items-center gap-2 text-warning">
              <FaLightbulb /> How it Works
            </h5>
            <ul className="list-unstyled d-flex flex-column gap-3 small text-muted mb-0">
              <li className="d-flex gap-2">
                <FaMagic className="mt-1 text-primary" />
                <span>AI analyzes your goal and creates a structured weekly schedule.</span>
              </li>
              <li className="d-flex gap-2">
                <FaBookOpen className="mt-1 text-primary" />
                <span>Incorporates Bloom's Taxonomy for effective learning progression.</span>
              </li>
              <li className="d-flex gap-2">
                <FaInfoCircle className="mt-1 text-primary" />
                <span>Includes daily tasks, quizzes, and YouTube video recommendations.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

    </SidebarLayout>
  );
}
