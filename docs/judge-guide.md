# ⚖️ Judge Quick Start Guide

Welcome to the RootCause AI repository! We respect your time, so this guide is designed to help you evaluate the project in under 5 minutes.

## 🌟 Project Summary
RootCause AI is a production-grade, autonomous incident resolution platform designed for Site Reliability Engineers (SREs). It analyzes stack traces and system logs using **Groq** for lightning-fast inference, **cascadeflow** for intelligent model routing, and a custom **Hindsight Memory Engine** to learn from past outages.

## 🚀 How to Run (Under 5 Minutes)
1. Clone the repo: `git clone <repo_url> && cd rootcause-ai`
2. Start Backend: `cd backend && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --reload`
3. Start Frontend: `cd frontend && npm i && npm run dev`
4. Access at `http://localhost:5173`

## 🎯 Demo Scenario
1. Navigate to the **Dashboard**. Note the performance and skeleton loaders.
2. Click **Simulate Incident** to generate a mock production outage.
3. Click **Analyze AI**. Watch the **Processing Timeline** dynamically route the request via cascadeflow and query the Hindsight Memory Engine.
4. Review the Explainability Panel to see *why* the AI chose its resolution.
5. Click **Commit Resolution** to save the learnings back into the vector memory engine.

## 🏆 Scoring Highlights
- **Innovation**: First-of-its-kind integration of cascadeflow routing combined with a contextual Hindsight Memory vector engine for SRE operations.
- **UI/UX**: Premium, dark-mode glassmorphism design with Framer Motion micro-animations.
- **Production Readiness**: Hardened API with Rate Limiting, CORS restrictions, global exception sanitization, and zero TypeScript `any` types.
