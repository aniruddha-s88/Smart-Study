import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import StudentPortal from "./pages/StudentPortal";
import ImageProcessor from "./pages/Imageprocessor";
import ParentDashboard from "./pages/Dashboard";
import StudyPlans from "./pages/StudyPlans";
import ViewStudyPlan from "./pages/ViewStudyPlan";
import Profile from "./pages/Profile";
import GenerateStudyPlan from "./pages/GenerateStudyPlan";
import QuizFromSummary from "./pages/QuizFromSummary";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student-portal" element={<StudentPortal />} />
        <Route path="/upload" element={<ImageProcessor />} />
        <Route path="/quiz-from-summary" element={<QuizFromSummary />} />
        <Route path="/parent-dashboard" element={<ParentDashboard />} />
        <Route path="/study-plans" element={<StudyPlans />} />
        <Route path="/view-study-plan" element={<ViewStudyPlan />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/generate-study-plan" element={<GenerateStudyPlan />} />
      </Routes>
    </Router>
  );
}

export default App;
