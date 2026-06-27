# RootCause AI 🔍
> **The Autonomous Production Intelligence Platform**

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-00a393)
![React](https://img.shields.io/badge/React-18.2-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6)
![Groq](https://img.shields.io/badge/AI-Groq-f55036)
![cascadeflow](https://img.shields.io/badge/Routing-cascadeflow-7b2cbf)
![Status: Production Ready](https://img.shields.io/badge/Status-Production_Ready-success)

*Placeholder for Project Banner: `![Banner](assets/banner/main-banner.png)`*

## 📖 Table of Contents
- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Workflow](#-workflow)
- [Installation Guide](#-installation-guide)
- [API Documentation](#-api-documentation)
- [AI Architecture](#-ai-architecture)
- [Screenshots](#-screenshots)
- [Demo](#-demo)
- [Testing & Security](#-testing--security)
- [Future Roadmap](#-future-roadmap)

---

## 🎯 Project Overview
**The Problem**: When production systems go down, SREs spend hours sifting through stack traces, logs, and disparate dashboards to find the root cause, costing thousands of dollars per minute in downtime.
**The Solution**: RootCause AI is an autonomous, context-aware incident diagnosis engine. By combining the blistering inference speed of **Groq**, the dynamic model routing of **cascadeflow**, and a custom **Hindsight Memory Engine**, it automatically diagnoses stack traces and suggests proven resolutions in milliseconds.

---

## ✨ Key Features
- **🧠 AI Incident Analysis**: Real-time stack trace ingestion and root cause analysis.
- **⚡ Groq AI Integration**: Ultra-low latency inference for split-second diagnostics.
- **📚 Hindsight Memory Engine**: Vector-based semantic search to recall past incidents and their resolutions, preventing repeated mistakes.
- **🚦 cascadeflow Runtime Intelligence**: Dynamic AI model routing based on log complexity and budget constraints.
- **📊 Analytics Dashboard**: Beautiful, real-time insights into incident trends and severity distributions.
- **🔍 Explainable AI (XAI)**: Full transparency into *why* the AI made a specific recommendation, backed by confidence scoring and evidence.

---

## 💻 Technology Stack
| Layer | Technology |
|---|---|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion |
| **Backend** | Python, FastAPI, SQLAlchemy, Pydantic |
| **Database** | SQLite (Production configurable to PostgreSQL) |
| **AI Models** | LLaMA 3 70B / 8B (via Groq), Mixtral |
| **Orchestration** | cascadeflow, Hindsight Memory Engine |

---

## 🏗️ Architecture

### High-Level System Architecture
```mermaid
graph LR
    UI[Frontend (React)] -->|REST API| API[Backend (FastAPI)]
    API --> DB[(SQLite DB)]
    API --> Router[cascadeflow Router]
    API --> Memory[Hindsight Engine]
    Router --> Groq[Groq API]
    Memory --> Groq
```

---

## 🔄 Workflow
`Incident` ➔ `Context Builder` ➔ `Hindsight Search` ➔ `Memory Ranking` ➔ `Prompt Builder` ➔ `cascadeflow Routing` ➔ `Groq Inference` ➔ `Analysis Result` ➔ `Memory Update` ➔ `Dashboard`

---

## 🚀 Installation Guide
### Prerequisites
- Node.js 18+
- Python 3.10+
- Groq API Key

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env # Add your GROQ_API_KEY
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Environment Variables
- `GROQ_API_KEY`: Required to authenticate with Groq's high-speed inference endpoints.
- `DATABASE_URL`: Connection string for the database (defaults to sqlite).
- `ENVIRONMENT`: `development` or `production`.

---

## 📸 Screenshots
* `assets/screenshots/dashboard.png` - Real-time Incident Dashboard
* `assets/screenshots/analysis.png` - Deep-Dive AI Analysis
* `assets/screenshots/runtime.png` - cascadeflow Analytics

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
