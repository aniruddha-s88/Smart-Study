# Smart Study Proper: Architecture & Flow Analysis

This document provides a comprehensive overview of the **Smart Study Proper** application architecture, component design, and end-to-end data flows.

## 1. System Architecture Diagram

The application follows a modern **Client-Server** architecture with a decoupled frontend and backend, integrated with external AI services.

![System Architecture](./docs/architecture.png)

---

## 2. Component Design Diagram

Focusing on the core modules that power the educational features.

![Component Design](./docs/design.png)

---

## 3. Complete Flow Diagram (Image Processing to Quiz)

This sequence diagram illustrates the flow when a student uploads an image of study material.

![Complete Flow](./docs/flow.png)

---

## 4. AI Study Planner Flow

How the AI creates personalized learning paths.

![AI Study Planner](./docs/planner.png)

### Workflow Block Diagram (For Report)

This block diagram represents the end-to-end technical workflow of the AI Study Planner.

![AI Study Planner Workflow](./docs/planner_workflow.png)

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
