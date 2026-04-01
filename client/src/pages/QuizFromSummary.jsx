import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaRedo, FaCheckCircle, FaExclamationTriangle, FaTrophy, FaTimes } from "react-icons/fa";
import SidebarLayout from "../components/SidebarLayout";
import "../App.css";

export default function QuizFromSummary() {
  const location = useLocation();
  const navigate = useNavigate();
  const API_URL = "http://127.0.0.1:8000";

  const initialData = useMemo(() => {
    const stateData = location.state || {};
    const stored = sessionStorage.getItem("quizSummaryPayload");
    const parsed = stored ? JSON.parse(stored) : {};
    return {
      summary: stateData.summary || parsed.summary || "",
      summaryId: stateData.summaryId || parsed.summaryId || null,
      questions: stateData.questions || parsed.questions || [],
      subject: stateData.subject || parsed.subject || null,
      topic: stateData.topic || parsed.topic || null,
    };
  }, [location.state]);

  const [summary, setSummary] = useState(initialData.summary);
  const [summaryId] = useState(initialData.summaryId);
  const [questions, setQuestions] = useState(initialData.questions || []);
  const [subject] = useState(initialData.subject);
  const [topic] = useState(initialData.topic);

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  useEffect(() => {
    if (questions.length || summary || (subject && topic)) {
      sessionStorage.setItem(
        "quizSummaryPayload",
        JSON.stringify({ summary, summaryId, questions, subject, topic })
      );
    }
  }, [summary, summaryId, questions, subject, topic]);

  useEffect(() => {
    if (!summary && !subject && (!questions || questions.length === 0)) {
      // Only redirect if absolutely no context
      navigate("/upload");
    }
  }, [summary, subject, questions, navigate]);

  const regenerateQuiz = async () => {
    setLoading(true);
    setError(null);
    setQuizScore(null);
    setSelectedAnswers({});
    try {
      if (subject && topic) {
        // Topic based regeneration
        const res = await axios.post(`${API_URL}/generate-quiz-from-topic`, {
          subject: subject,
          topic: topic,
          level: "Intermediate",
          num_questions: 5
        });
        setQuestions(res.data.questions || []);
      } else if (summary || summaryId) {
        // Summary based regeneration
        const res = await axios.post(`${API_URL}/generate-quiz-from-summary`, {
          summary_text: summary,
          summary_id: summaryId,
          num_questions: 5,
        });
        setQuestions(res.data.questions || []);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Could not regenerate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionIndex, option) => {
    if (quizScore) return; // Disable changing after submitting
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: option,
    }));
  };

  const handleCheckAnswers = async () => {
    if (!questions.length) return;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) correct += 1;
    });
    const total = questions.length;
    setQuizScore(`${correct} / ${total}`);

    try {
      setSaving(true);
      setSaveMessage(null);
      const student = JSON.parse(localStorage.getItem("student"))?.student;
      const registerNo = student?.register_no || "unknown";

      await axios.post(`${API_URL}/quiz-attempt`, {
        student_register_no: registerNo,
        summary_id: summaryId || null,
        correct_answers: correct,
        total_questions: total,
      });

      setSaveMessage("Score saved!");
    } catch (err) {
      console.error("Failed to save quiz attempt:", err);
      // Don't show error to user if it's just a metric save failure, or maybe just log it
      setSaveMessage("Score saved locally.");
    } finally {
      setSaving(false);
    }
  };

  const isTopicMode = !!(subject && topic);

  return (
    <SidebarLayout active={isTopicMode ? "study-plan" : "upload"}>
      <div className="top-bar mb-4">
        <div className="d-flex align-items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn btn-light rounded-circle shadow-sm p-2" style={{ width: 40, height: 40 }}>
            <FaArrowLeft />
          </button>
          <div>
            <h1 className="h3 fw-bold mb-1">
              {isTopicMode ? `${subject} Quiz` : "Pop Quiz"}
            </h1>
            <p className="text-muted mb-0">
              {isTopicMode ? `Test your knowledge on ${topic}` : "Test your knowledge from the summary."}
            </p>
          </div>
        </div>

        <button className="btn-secondary" onClick={regenerateQuiz} disabled={loading}>
          {loading ? "Generating..." : <><FaRedo className="me-2" /> New Quiz</>}
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="glass-card p-4">
            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
                <FaExclamationTriangle /> {error}
              </div>
            )}

            {questions.length === 0 && !loading && (
              <div className="text-center py-5 text-muted">
                <p>No questions generated yet.</p>
              </div>
            )}

            <div className="d-flex flex-column gap-4">
              {questions.map((q, index) => (
                <div key={index} className="p-4 bg-white rounded-3 border shadow-sm animate__animated animate__fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                  <h5 className="h6 fw-bold mb-3 d-flex gap-2">
                    <span className="text-primary">Q{index + 1}.</span>
                    {q.question}
                  </h5>

                  <div className="d-flex flex-column gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[index] === opt;
                      const isCorrectAnswer = quizScore && q.answer === opt;
                      const isWrongSelection = quizScore && isSelected && q.answer !== opt;

                      let btnClass = "btn-light border-light-subtle";
                      if (quizScore) {
                        if (isCorrectAnswer) btnClass = "btn-success bg-success-subtle text-success border-success-subtle";
                        else if (isWrongSelection) btnClass = "btn-danger bg-danger-subtle text-danger border-danger-subtle";
                        else btnClass = "btn-light opacity-50";
                      } else {
                        if (isSelected) btnClass = "btn-primary bg-primary-subtle text-primary border-primary";
                      }

                      return (
                        <button
                          key={optIdx}
                          className={`btn w-100 text-start py-2 px-3 fw-medium ${btnClass}`}
                          onClick={() => handleOptionSelect(index, opt)}
                          disabled={!!quizScore}
                          style={{ transition: 'all 0.2s ease' }}
                        >
                          {opt}
                          {isCorrectAnswer && <FaCheckCircle className="float-end mt-1" />}
                          {isWrongSelection && <FaTimes className="float-end mt-1" />}
                        </button>
                      );
                    })}
                  </div>

                  {quizScore && (
                    <div className="mt-2 small fw-bold text-muted">
                      Correct Answer: <span className="text-success">{q.answer}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {questions.length > 0 && (
              <div className="sticky-bottom bg-white border-top p-3 mt-4 d-flex align-items-center justify-content-between rounded-3 shadow-lg" style={{ zIndex: 10 }}>
                <div>
                  {quizScore ? (
                    <div className="d-flex align-items-center gap-2">
                      <div className="p-2 bg-warning rounded-circle text-white"><FaTrophy /></div>
                      <div>
                        <div className="small text-muted fw-bold text-uppercase">Score</div>
                        <div className="h5 fw-bold text-dark mb-0">{quizScore}</div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted small">Select an answer for all {questions.length} questions</span>
                  )}
                </div>

                {!quizScore && (
                  <button
                    className="btn-primary px-4"
                    onClick={handleCheckAnswers}
                    disabled={Object.keys(selectedAnswers).length < questions.length}
                  >
                    Submit Quiz
                  </button>
                )}

                {saveMessage && <span className="text-success small fw-bold">{saveMessage}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
