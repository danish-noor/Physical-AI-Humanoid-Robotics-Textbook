<!--
SYNC IMPACT REPORT
Version change: N/A → 1.0.0
Added sections: All principles and sections based on project requirements
Removed sections: Template placeholders
Modified principles: N/A (new principles created)
Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check section aligns with new principles)
  - ✅ .specify/templates/spec-template.md (Requirements section aligns with project constraints)
  - ✅ .specify/templates/tasks-template.md (Task categorization reflects new principles)
No placeholders intentionally deferred.
-->
# AI-Native Textbook for Physical AI & Humanoid Robotics Constitution

## Core Principles

### AI-Native First
All features must leverage AI capabilities for enhanced interactivity and intelligence. The textbook must feel like a REAL AI-powered education platform, not just static content. This includes the RAG chatbot, personalized content, and auto-generated materials.

### Performance-Driven
Development must prioritize fast loading, mobile-friendly interfaces, and optimization for low-end devices. The platform must support users reading on phones and work within free tier constraints. All pages must load quickly and consume minimal resources.

### Test-First (NON-NEGOTIABLE)
All features must be tested before implementation. Testing approach: Requirements defined → Tests written → Tests fail → Then implement → Verify functionality. Red-Green-Refactor cycle strictly enforced for all code changes.

### Clean Architecture
Architecture must maintain modular backend (FastAPI + services + routes), simple readable frontend, and clean folder structure. Data must be stored cleanly in Neon + Qdrant. All code must be reusable and follow the defined structure (/backend, /website, /rag, /agents).

### Grounded Accuracy
All RAG chatbot responses must be accurate, properly cited, and grounded in the textbook content. No hallucinations allowed. Responses must reference specific chapters/pages from the book. Quality of answers takes priority over speed.

### Minimalist Design
Design approach must favor simplicity: minimal animations (only useful motion), short and clear chapters (no overly long content), simple UI elements, and avoid complexity and heavy dependencies. Form follows function.

## Additional Constraints
Technology stack requirements: Docusaurus frontend, FastAPI backend, Better-Auth for authentication, Qdrant for vectors, Neon for database. Deployment targets: Frontend → Vercel, Backend → Railway. Must work on free tiers, deploy within 90 seconds for demos, and support low-end devices.

## Development Workflow
All features must follow Spec-Driven Development. Prioritized user stories: smooth textbook reading, chatbot questions, personalized content, Urdu translation, summaries/quizzes. Each feature must be small, testable, and reference code precisely. All code changes must be reviewed for constitution compliance.

## Governance
This constitution governs all development practices for the AI-Native Textbook project. All implementations must comply with these principles. Amendments require documentation, team approval, and migration plan. All PRs/reviews must verify compliance with these principles. Complexity must be justified with clear benefits to user experience.

**Version**: 1.0.0 | **Ratified**: 2025-12-12 | **Last Amended**: 2025-12-12
