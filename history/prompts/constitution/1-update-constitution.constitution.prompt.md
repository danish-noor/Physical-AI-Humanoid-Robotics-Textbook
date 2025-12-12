---
id: 1
title: "Update constitution for AI textbook project"
stage: constitution
date_iso: "2025-12-12"
surface: "agent"
model: "claude-sonnet-4-5-20250929"
feature: "none"
branch: "master"
user: "user"
command: "/sp.constitution"
labels: ["constitution", "project-setup", "principles"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files_yaml: |
  - .specify/memory/constitution.md
tests_yaml: |
  - none
---

# Update constitution for AI textbook project

## Context
User provided requirements for an AI-Native Textbook for Physical AI & Humanoid Robotics project, including mission, core deliverables, success criteria, non-goals, architecture principles, user stories, constraints, and risks.

## Prompt
```
Project Constitution: AI-Native Textbook for Physical AI & Humanoid Robotics
1. Mission
Build a fully AI-native, interactive, intelligent textbook that teaches the Physical AI & Humanoid Robotics course. The product must be fast, simple, beautiful, and feel like a REAL AI-powered education platform - not just a book.

2. Core Deliverables
A Docusaurus-based interactive textbook with 6-8 short, clean, modern chapters.

A fully functional RAG chatbot answering questions ONLY from the book.

User authentication (signup/login) using Better-Auth.

Personalized chapter content based on user background.

One-click Urdu translation for every chapter.

Auto-generated summaries, quizzes, and learning boosters.

3. Success Criteria
Clean UI, fast loading, mobile-friendly.

Book readable in < 45 minutes total.

RAG answers accurate, cited, and grounded.

Personalization visibly improves text.

Urdu translation high-quality and fast.

Fully deployed:

Frontend → Vercel

Backend → Railway

Vectors → Qdrant

Database → Neon

4. Non-Goals
No extra animations beyond minimal useful motion.

No overly long chapters (short + clear only).

No complex robotics code - only education content.

5. Architecture Principles
Keep frontend extremely simple, readable.

Keep backend modular (FastAPI + services + routes).

All data must be stored cleanly in Neon + Qdrant.

Use clean folder structure:

/backend

/website

/rag

/agents

Use reusable agent skills for bonus scoring.

6. User Stories (Prioritized)
As a learner, I want to read the textbook smoothly.

As a learner, I want to ask the chatbot questions.

As a learner, I want personalized content based on my background.

As a learner, I want Urdu translation.

As a learner, I want summaries + quizzes.

As an admin, I want clean architecture and deployment.

7. Constraints
Must work on free tiers (Qdrant + Neon).

Must deploy within 90 seconds demo recording.

Must support low-end devices (users reading on phones).

Must avoid complexity and heavy dependencies.

8. Risks & Mitigat
```

## Response Summary
Updated the project constitution template with concrete values for the AI-Native Textbook for Physical AI & Humanoid Robotics project. The constitution now includes:

- Six core principles: AI-Native First, Performance-Driven, Test-First, Clean Architecture, Grounded Accuracy, and Minimalist Design
- Additional constraints section with technology stack and deployment requirements
- Development workflow section aligned with Spec-Driven Development
- Governance section with compliance requirements
- Version 1.0.0 with proper dates

The constitution reflects all the requirements from the user input, including the mission, deliverables, architecture principles, and constraints.

## Outcome
The project constitution has been successfully created with all placeholder tokens replaced with concrete values based on the project requirements. The constitution is now ready for use in guiding the development of the AI-Native Textbook for Physical AI & Humanoid Robotics project.