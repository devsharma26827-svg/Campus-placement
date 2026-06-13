# Campus Placement AI 🚀

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/devsharma26827-svg/Campuse-placement?style=flat)](https://github.com/devsharma26827-svg/Campuse-placement/stargazers)
[![Vite](https://img.shields.io/badge/Vite-6.x-blueviolet.svg)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5.x-blue.svg)](https://expressjs.com/)
[![Gemini AI](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-orange.svg)](https://deepmind.google/technologies/gemini/)

An advanced, recruiter-grade **Campus Placement Assistant** designed to help students optimize their placement preparation, audit resumes, discover technical career paths, track job applications, and simulate actual recruitment interview rounds using Gemini AI.

---

## 📋 Problem Statement

Traditional university placement workflows are heavily fragmented. Students struggle to find target skills, gauge their resume compatibility for modern ATS (Applicant Tracking Systems), prepare for technical question rounds, and track applications. On the other side, recruiters face the daunting task of filtering through thousands of applications with varying skills lists without clear indicators of match score.

---

## 💡 Solution

**Campus Placement AI** bridges this gap by offering a centralized placement hub. 

* For **Students**: Provides AI-powered resume audits (ATS score), skill gap and weekly roadmap generation, mock technical interview grading, and career guidance via an AI Mentor.
* For **Recruiters**: Provides recruitment metrics (jobs posted, active applicants, average scores) and a leaderboard displaying top-scoring candidates to find talent quickly.

---

## ✨ Features

### 👨‍🎓 Student Hub
1. **ATS Resume Analyzer**: Paste resume text to calculate compliance percentage, identify missing keywords, highlight structural weaknesses, and suggest formatting changes.
2. **Skill Gap & Roadmap**: Input target roles to calculate matching vs. missing skills and compile a custom 4-week learning curriculum.
3. **Mock Interview Simulator**: Choose a role, answer technical questions sequentially, and get evaluated out of 10 with ideal answers provided.
4. **AI Career Mentor**: Chatbot counselor providing tailored University placement guidance.
5. **Job Discovery & Tracker**: Apply to recruiter-posted openings and track matching scores.

### 🏢 Recruiter Console
1. **Top Candidate Leaderboard**: Track student performance sorted by average AI application scores.
2. **Interactive Stats Row**: Monitor posted jobs, applicant volumes, and score averages.
3. **Job Management Console**: Post openings specifying required skills and minimum education requirements, review applicants, or fetch AI-recommended candidates.

---

## 🎨 Screenshots

### Recruiter Dashboard
![Recruiter Dashboard](file:///C:/Users/devsh/.gemini/antigravity/brain/6246a961-351f-4144-8706-7e27cc7364b7/recruiter_home_page_1776360037280.png)

### Recruiter Profile & Settings
![Recruiter Profile](file:///C:/Users/devsh/.gemini/antigravity/brain/6246a961-351f-4144-8706-7e27cc7364b7/recruiter_profile_page_1776360050889.png)

---

## 🏗️ Architecture Diagram

The system employs a standard three-tier architecture:

```mermaid
graph TD
    subgraph Client Layer (React / Vite)
        A[Auth Page] --> B[Student Profile & AI Hub]
        A --> C[Recruiter Console]
    end
    
    subgraph Application Layer (Node.js / Express)
        B -->|HTTP Requests| D[Router & Auth Middleware]
        C -->|HTTP Requests| D
        D --> E[Auth Controller]
        D --> F[AI Controller]
        D --> G[Job Controller]
    end
    
    subgraph AI Service
        F -->|Prompt Engineering| H[Google Gemini API]
    end
    
    subgraph Data Layer (MySQL)
        E -->|Queries| I[(MySQL Database)]
        G -->|Queries| I
    end
```

---

## 🛠️ Tech Stack

* **Frontend**: React.js, Vite, Axios, React Router Dom
* **Backend**: Node.js, Express, JSON Web Token (JWT), bcryptjs
* **Database**: MySQL 8.x
* **AI Platform**: Google Generative AI SDK (Gemini-1.5-flash)
* **DevOps**: Docker, Docker Compose, Nginx (frontend server)

---

## 🚀 Installation & Local Development

### Prerequisites
* [Node.js](https://nodejs.org) (v18 or higher)
* [MySQL Server](https://dev.mysql.com/downloads/installer/) (v8.x)
* [Gemini API Key](https://aistudio.google.com/)

### Run in Under 5 Minutes (Docker Compose)
1. Clone the repository and navigate to the folder:
   ```bash
   git clone https://github.com/devsharma26827-svg/Campuse-placement.git
   cd Campuse-placement
   ```
2. Insert your Gemini API Key in the `docker-compose.yml` file under `backend -> environment`.
3. Spin up the containers:
   ```bash
   docker-compose up --build
   ```
4. Access the React app at `http://localhost` and the API server at `http://localhost:3000`.

### Manual Setup (Without Docker)
1. **Configure Database**:
   * Create a database: `CREATE DATABASE placement_db;`
   * Run the SQL statements inside [schema.sql](database/schema.sql) to initialize tables.

2. **Configure Backend**:
   * Navigate to backend directory: `cd backend`
   * Install packages: `npm install`
   * Copy the `.env.example` to `.env` and fill in your DB credentials, JWT secret, and Gemini API Key:
     ```env
     PORT=3000
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=placement_db
     JWT_SECRET=any_jwt_secret
     GEMINI_API_KEY=your_gemini_api_key
     ```
   * Start the API Server: `npm start` (Runs on `http://localhost:3000`)

3. **Configure Frontend**:
   * Navigate to frontend directory: `cd ../frontend`
   * Install packages: `npm install`
   * Launch Vite development server: `npm run dev` (Runs on `http://localhost:5173`)

---

## ⚙️ Environment Variables

The backend application requires the following environment configurations:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Local host port of Express server | `3000` |
| `DB_HOST` | Database server endpoint | `localhost` |
| `DB_USER` | MySQL login username | `root` |
| `DB_PASSWORD` | MySQL login password | `password123` |
| `DB_NAME` | MySQL schema namespace | `placement_db` |
| `JWT_SECRET` | Signing secret key for JWT validation | `mySuperSecureSecret!Key` |
| `GEMINI_API_KEY` | Google AI API Key | `AIzaSyBw...` |

---

## 📖 API Reference

### 🔐 Authentication
* `POST /api/auth/register` - Register student/recruiter
* `POST /api/auth/login` - Authenticate users

### 🎓 Student Endpoints
* `GET /api/student/profile` - Fetch profile metadata
* `PUT /api/student/profile` - Update skills, education, and name
* `GET /api/student/applications` - View applied jobs and AI scores

### 🏢 Recruiter Endpoints
* `GET /api/recruiter/profile` - Fetch recruiter profile
* `PUT /api/recruiter/profile` - Update recruiter's name
* `GET /api/recruiter/stats` - Fetch placement metrics (Total Jobs, Applicants)
* `GET /api/recruiter/top-candidates` - Fetch top 10 ranked students

### 🤖 AI Endpoints
* `POST /api/ai/resume-analyzer` - Run ATS resume compliance audit
* `POST /api/ai/skill-gap` - Analyze skill gap against target role
* `POST /api/ai/roadmap` - Compile personalized 4-week roadmap
* `POST /api/ai/career-recommendations` - Predict career options from profile
* `POST /api/ai/mentor` - Single-turn chat message with AI Career Mentor
* `POST /api/ai/interview/start` - Generate 5 technical mock interview questions
* `POST /api/ai/interview/evaluate` - Score and review response to technical question

---

## 📂 Project Structure

```
Campuse-placement/
├── backend/
│   ├── config/             # DB Pool wrapper (db.js)
│   ├── controllers/        # Express handlers (aiController.js, authController.js)
│   ├── middlewares/        # JWT validator (authMiddleware.js)
│   ├── routes/             # API Router definitions (aiRoutes.js, studentRoutes.js)
│   ├── Dockerfile          # Node.js production image setup
│   ├── .env.example        # Environment layout details
│   ├── server.js           # Server initializer
│   └── package.json
├── database/
│   └── schema.sql          # DB schema migration definitions
├── frontend/
│   ├── src/
│   │   ├── components/     # UI components (Navbar.jsx)
│   │   ├── pages/          # Layout views (StudentProfile.jsx, Auth.jsx)
│   │   ├── App.jsx         # App router
│   │   ├── index.css       # Visual styles and animations
│   │   └── main.jsx
│   ├── Dockerfile          # Nginx build environment
│   └── package.json
├── docker-compose.yml      # Docker Multi-container conductor
└── README.md
```

---

## 🚀 Future Roadmap
- [ ] Integration with LinkedIn API for single-click profile importing.
- [ ] Real-time video/voice mock interviews with speech-to-text transcript analysis.
- [ ] Automated email alerts notifying students of high-percentage matching jobs.
- [ ] Integrated code execution editor inside mock interviews.

---

## 🤝 Contributing

Contributions make the open-source community an amazing place to learn and build. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on branch naming, code structure, and pull request policies.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
