// Home.jsx
import React from "react";
import { Container, Row, Col, Navbar, Nav, Card, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-card)' }}>
      {/* Navbar */}
      <Navbar
        expand="lg"
        variant="light"
        className="py-3 shadow-sm"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}
      >
        <Container>
          <Navbar.Brand
            href="#"
            className="d-flex align-items-center gap-2"
            style={{
              color: "var(--primary)",
              fontWeight: "800",
              fontSize: "1.5rem",
              letterSpacing: "-0.5px",
            }}
          >
            <div style={{
              width: '40px', height: '40px',
              background: 'var(--grad-primary)',
              borderRadius: '12px',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
            }}>
              <i className="bi bi-book-half"></i>
            </div>
            SmartStudy
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
            <Nav className="gap-2">
              <button
                className="btn-secondary"
                style={{ padding: '10px 24px' }}
                onClick={() => navigate("/login")}
              >
                <i className="bi bi-box-arrow-in-right me-2"></i>Login
              </button>
              <button
                className="btn-primary"
                style={{ padding: '10px 24px', boxShadow: 'var(--shadow-glow)' }}
                onClick={() => navigate("/register")}
              >
                <i className="bi bi-rocket-takeoff me-2"></i>Get Started
              </button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Hero Section */}
      <section className="d-flex align-items-center position-relative overflow-hidden" style={{ minHeight: "90vh", background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)' }}>
        {/* Animated Background Elements */}
        <div style={{ position: 'absolute', top: '10%', right: '5%', width: '400px', height: '400px', background: 'var(--primary)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%', animation: 'float 6s ease-in-out infinite' }}></div>
        <div style={{ position: 'absolute', bottom: '10%', left: '5%', width: '350px', height: '350px', background: 'var(--secondary)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%', animation: 'float 8s ease-in-out infinite' }}></div>

        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="text-center text-lg-start mb-5 mb-lg-0">


              <h1
                style={{
                  fontSize: "3.8rem",
                  fontWeight: "900",
                  letterSpacing: "-1.5px",
                  lineHeight: "1.1",
                  marginBottom: "24px",
                  color: "#1e293b"
                }}
                className="animate__animated animate__fadeInUp"
              >
                Study Smarter,{" "}
                <span style={{
                  background: "var(--grad-primary)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}>Not Harder</span>
              </h1>

              <p
                style={{
                  fontSize: "1.3rem",
                  marginBottom: "40px",
                  lineHeight: "1.7",
                  color: "#64748b"
                }}
                className="animate__animated animate__fadeInUp animate__delay-1s"
              >
                Transform your learning with AI-powered summaries, instant quizzes, and personalized study plans. Master any subject faster.
              </p>

              <div className="d-flex gap-3 justify-content-center justify-content-lg-start animate__animated animate__fadeInUp animate__delay-1s mb-4">
                <button
                  className="btn-primary btn-lg"
                  style={{ padding: '14px 32px', fontSize: '1.1rem', boxShadow: '0 8px 20px rgba(99, 102, 241, 0.3)' }}
                  onClick={() => navigate("/register")}
                >
                  <i className="bi bi-rocket-takeoff me-2"></i>Start Learning Free
                </button>

              </div>


            </Col>

            <Col lg={6} className="d-none d-lg-block">

            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-5" style={{ background: '#ffffff' }}>
        <Container className="py-5">
          <Row className="text-center mb-5">
            <Col>
              <Badge bg="primary" className="mb-3 px-3 py-2 rounded-pill">Features</Badge>
              <h2 className="fw-bold mb-3" style={{ fontSize: '2.5rem' }}>Everything You Need to Excel</h2>
              <p className="text-muted fs-5">Powerful AI tools designed to supercharge your learning</p>
            </Col>
          </Row>

          <Row className="g-4">
            {[
              {
                icon: 'bi-file-earmark-text',
                title: 'Smart Summaries',
                desc: 'Upload any textbook images or notes and get summaries based on the content ',
                color: '#6366f1',
                gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)'
              },
              {
                icon: 'bi-lightning-charge-fill',
                title: 'Instant Quizzes',
                desc: 'Test your knowledge with auto-generated MCQs tailored to your study material.',
                color: '#0ea5e9',
                gradient: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)'
              },
              {
                icon: 'bi-calendar-check',
                title: 'Study Planner',
                desc: 'Get personalized study schedules that adapt to your goals and availability.',
                color: '#f43f5e',
                gradient: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 100%)'
              },
              {
                icon: 'bi-graph-up-arrow',
                title: 'Progress Tracking',
                desc: 'Monitor your learning journey with detailed analytics and insights.',
                color: '#10b981',
                gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              },
              {
                icon: 'bi-people-fill',
                title: 'Parent Dashboard',
                desc: 'Parents can track their children\'s progress and study habits in real-time.',
                color: '#f59e0b',
                gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
              },
              {
                icon: 'bi-trophy-fill',
                title: 'Gamification',
                desc: 'Earn streaks, badges, and XP points to stay motivated and engaged.',
                color: '#8b5cf6',
                gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
              }
            ].map((feature, idx) => (
              <Col md={6} lg={4} key={idx}>
                <Card className="h-100 border-0 shadow-sm hover-lift" style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}>
                  <Card.Body className="p-4 text-center">
                    <div
                      className="d-inline-flex align-items-center justify-content-center mb-3"
                      style={{
                        width: '70px',
                        height: '70px',
                        borderRadius: '16px',
                        background: feature.gradient,
                        color: 'white',
                        fontSize: '28px',
                        boxShadow: `0 8px 20px ${feature.color}40`
                      }}
                    >
                      <i className={`bi ${feature.icon}`}></i>
                    </div>
                    <h4 className="fw-bold mb-3">{feature.title}</h4>
                    <p className="text-muted mb-0">{feature.desc}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>


      {/* Footer */}
      <footer
        className="py-5 border-top"
        style={{
          background: '#ffffff',
          color: "var(--text-muted)",
        }}
      >
        <Container>
          <div className="text-center text-muted">
            © {new Date().getFullYear()} SmartStudy. All rights reserved. Made with <i className="bi bi-heart-fill text-danger"></i> for students.
          </div>
        </Container>
      </footer>

      <style jsx>{`
        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.15) !important;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
