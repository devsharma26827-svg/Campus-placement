# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-06-12
### Added
- **AI Resume Analyzer & ATS Auditor**: Evaluates resume text against recruiter requirements and returns recommendations and scoring metrics.
- **AI Skill Gap & Roadmap Generator**: Maps student profiles against specific target roles and creates a week-by-week learning syllabus.
- **AI Career Mentor Chatbot**: Interactive technical university career coach advising students.
- **Mock Interview simulator console**: Grades 5-step technical interview scripts with metrics, gaps, and suggestions.
- **Recruiter stats and top candidate metrics panel**.
- Docker configurations and multi-container docker-compose setup.
- Open source community guidelines and licensing.

### Fixed
- Recruiter settings name bug where field was readOnly. Added profile updates PUT endpoint.
- Corrected student profile routing links from `/student/dashboard` (which redirected to home) to `/student/profile`.
