import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SidebarLayout from "../components/SidebarLayout";
import { FaCloudUploadAlt, FaMagic, FaArrowRight, FaSpinner, FaFileAlt } from "react-icons/fa";

export default function ImageProcessor() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryId, setSummaryId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();
  const API_URL = "http://127.0.0.1:8000";

  // On load, clear any previous cached image/results to force fresh upload
  useEffect(() => {
    localStorage.removeItem("uploadedImage");
    localStorage.removeItem("extractedText");
    localStorage.removeItem("summary");
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const fetchQuiz = async (summaryText, summaryIdValue) => {
    if (!summaryText) return { questions: [] };
    const quizRes = await axios.post(`${API_URL}/generate-quiz-from-summary`, {
      summary_text: summaryText,
      summary_id: summaryIdValue,
      num_questions: 5,
    });
    return quizRes.data.questions || [];
  };

  const handleExtractText = async () => {
    if (!selectedFile) {
      setError("Please select an image to upload.");
      return;
    }

    setLoading(true);
    setError(null);
    setText("");
    setSummary("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      // Get student register number from localStorage if available
      const student = JSON.parse(localStorage.getItem("student"))?.student;
      if (student?.register_no) {
        formData.append("student_register_no", student.register_no);
      }

      const result = await axios.post(`${API_URL}/process-image`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSummaryId(result.data.summary_id || null);
      setText(result.data.extracted_text);
      setSummary(result.data.summary);
    } catch (err) {
      console.error("Error processing image:", err);
      setError(
        err.response?.data?.detail ||
        "Failed to process image. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoToQuiz = async () => {
    if (!summary) return;

    try {
      const questions = await fetchQuiz(summary, summaryId);

      sessionStorage.setItem(
        "quizSummaryPayload",
        JSON.stringify({
          summary,
          summaryId,
          questions,
        })
      );

      navigate("/quiz-from-summary", {
        state: {
          summary,
          summaryId,
          questions,
        },
      });
    } catch (err) {
      console.error("Error preparing quiz:", err);
      alert(
        "Could not generate quiz from the summary. Please try processing the image again."
      );
    }
  };

  return (
    <SidebarLayout active="upload">
      <div className="top-bar mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Image Processor</h1>
          <p className="text-muted mb-0">Upload study materials to extract text and generate summaries.</p>
        </div>
      </div>

      <div className="row g-4 justify-content-center">
        <div className="col-lg-5">
          <div className="glass-card p-4 h-100">
            <h4 className="h6 fw-bold mb-3">1. Upload Image</h4>
            <label
              className="upload-zone text-center p-5 border-dashed rounded-3 bg-light mb-3 d-block"
              style={{ position: "relative", cursor: "pointer" }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              htmlFor="image-upload-input"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="img-fluid rounded shadow-sm" style={{ maxHeight: 300 }} />
              ) : (
                <div className="text-muted py-4">
                  <FaCloudUploadAlt size={48} className="mb-3 text-primary opacity-50" />
                  <p className="mb-0">Click to browse or drop an image here</p>
                </div>
              )}
              <input
                id="image-upload-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
              />
            </label>

            <div className="d-grid">
              <button
                className="btn-primary justify-content-center"
                onClick={handleExtractText}
                disabled={loading || !selectedFile}
              >
                {loading ? <><FaSpinner className="spinner-border spinner-border-sm me-2" /> Processing...</> : <><FaMagic className="me-2" /> Analyze Image</>}
              </button>
            </div>

            {error && (
              <div className="alert alert-danger mt-3 mb-0 py-2 small">
                {error}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="glass-card p-4 h-100 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="h6 fw-bold mb-0">2. Analysis Results</h4>
              {summary && (
                <button className="btn btn-sm btn-outline-primary" onClick={handleGoToQuiz}>
                  Take Quiz <FaArrowRight className="ms-1" />
                </button>
              )}
            </div>

            <div className="row g-3 flex-fill">
              <div className="col-12">
                <div className="bg-light p-3 rounded-3 h-100 border relative overflow-hidden">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="badge bg-white text-dark border">Extracted Text</span>
                  </div>
                  <div className="small text-muted" style={{ maxHeight: 250, overflowY: 'auto' }}>
                    {text ? text : <span className="opacity-50">Content will appear here...</span>}
                  </div>
                </div>
              </div>
              <div className="col-12">
                <div
                  className="p-3 rounded-3 h-100 border relative overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 60%, #ffffff 100%)",
                    borderColor: "#bbf7d0",
                    boxShadow: "inset 0 0 0 1px rgba(16, 185, 129, 0.08)",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-circle"
                        style={{
                          width: 28,
                          height: 28,
                          background: "#10b981",
                          color: "#fff",
                          fontSize: 12,
                        }}
                      >
                        <FaFileAlt />
                      </span>
                      <span className="fw-bold text-success">AI Summary</span>
                    </div>
                    <span
                      className="badge"
                      style={{
                        background: summary ? "#10b981" : "#cbd5e1",
                        color: summary ? "#fff" : "#0f172a",
                      }}
                    >
                      {summary ? "Ready" : "Waiting"}
                    </span>
                  </div>
                  <div
                    className="small"
                    style={{
                      maxHeight: 250,
                      overflowY: "auto",
                      color: "#0f172a",
                      lineHeight: 1.6,
                      fontSize: 14,
                      padding: "6px 2px 0",
                    }}
                  >
                    {summary ? (
                      summary
                    ) : (
                      <div className="text-muted">
                        Run the analysis to see a clean, readable summary here.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
