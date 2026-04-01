# Smart Study Proper: Architecture & Flow Analysis

This document provides a comprehensive overview of the **Smart Study Proper** application architecture, component design, and end-to-end data flows.

## 1. System Architecture Diagram

The application follows a modern **Client-Server** architecture with a decoupled frontend and backend, integrated with external AI services.

```mermaid
graph TD
    subgraph "Frontend (React.js)"
        UI["Web UI (Bootstrap/CSS)"]
        State["LocalState / Storage"]
        Axios["Axios (API Client)"]
    end

    subgraph "Backend (FastAPI)"
        API["FastAPI Endpoints"]
        Auth["Auth (JWT/Hashing)"]
        SQLAlchemy["SQLAlchemy (ORM)"]
        Tasks["Reminder Scheduler"]
    end

    subgraph "AI & Local Processing"
        OCR["Tesseract OCR (Local)"]
        Gemini["Google Gemini AI (Cloud)"]
        LocalNLP["NLTK/spaCy (Local)"]
    end

    subgraph "Database (MySQL)"
        DB[("MySQL Database")]
    end

    UI --> Axios
    Axios --> API
    API --> Auth
    API --> OCR
    API --> Gemini
    API --> LocalNLP
    API --> SQLAlchemy
    SQLAlchemy --> DB
    Tasks --> DB
```

---

## 2. Component Design Diagram

Focusing on the core modules that power the educational features.

```mermaid
classDiagram
    class Student {
        +String register_no
        +String name
        +String student_class
        +register()
        +login()
    }
    class Parent {
        +String email
        +String phone_number
        +viewProgress()
    }
    class Summary {
        +Integer id
        +Blob image_data
        +Text description
        +generateQuiz()
    }
    class StudyPlan {
        +Integer id
        +String subject
        +JSON plan_data
        +critique()
    }
    class QuizAttempt {
        +Integer score
        +DateTime created_at
    }

    Student "1" -- "0..*" Summary : uploads
    Student "1" -- "0..*" StudyPlan : has
    Student "1" -- "0..*" QuizAttempt : performs
    Parent "1" -- "1..*" Student : monitors
```

---

## 3. Complete Flow Diagram (Image Processing to Quiz)

This sequence diagram illustrates the flow when a student uploads an image of study material.

```mermaid
sequenceDiagram
    participant S as Student (Frontend)
    participant B as FastAPI (Backend)
    participant O as Tesseract OCR
    participant G as Gemini/Local NLP
    participant D as MySQL DB

    S->>B: POST /process-image (Image File)
    B->>O: Extract Text from Pixels
    O-->>B: Raw Text
    B->>G: Summarize Text (Gemini or local)
    G-->>B: Structured Summary
    B->>D: Save Image & Summary
    D-->>B: Summary ID
    B-->>S: JSON(Extracted Text, Summary, ID)
    
    Note over S,B: Student reviews summary
    
    S->>B: POST /generate-quiz-from-summary (Summary ID)
    B->>G: Generate MCQs from Summary
    G-->>B: List of Questions
    B-->>S: JSON(Quiz Questions)
    
    Note over S: Student completes quiz
    
    S->>B: POST /quiz-attempt (Score)
    B->>D: Record Attempt & Update Streak
    D-->>B: Success
    B-->>S: JSON(Updated Stats)
```

---

## 4. AI Study Planner Flow

How the AI creates personalized learning paths.

```mermaid
graph LR
    Input["Student Inputs:<br/>Subject, Goal, Time"] --> Prompt["Construct Prompt with<br/>Bloom's Taxonomy / Metacognition"]
    Prompt --> Gemini["Gemini AI<br/>(2.5 Flash)"]
    Gemini --> Parser["JSON Parser &<br/>Base64 Encoder"]
    Parser --> DB["Store in DB"]
    DB --> Output["Structured Plan with<br/>YouTube Video Links"]
```

## 5. Key Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React, Bootstrap | Responsive & Dynamic User Interface |
| **Backend** | FastAPI (Python) | High-performance asynchronous API |
| **Database** | MySQL, SQLAlchemy | Relational data persistence |
| **OCR** | Tesseract | Converting images to editable text |
| **AI (Cloud)** | Google Gemini 2.5 Flash | Advanced summarization & planning |
| **AI (Local)** | NLTK, spaCy, BART | Fallback NLP processing |
| **Scheduler** | APScheduler | Handling periodic study reminders |
