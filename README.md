# 🎯 AI Technical Mock Interviewer

An intelligent, full-stack AI Technical Mock Interviewer powered by **React 19**, **TypeScript**, **Node.js/Express**, and **Google Gemini 2.5 Flash API**. 

This application simulates real-time technical interviews by asking adaptive questions based on user background, evaluating candidate answers in real-time, providing constructive feedback (Score, Strengths, and Areas for Improvement), and dynamically adjusting question difficulty.

---

## ✨ Features

- **🧠 Adaptive AI Interviewer**: Uses Google Gemini 2.5 Flash API to generate contextual technical interview questions based on candidate introductions.
- **📊 Real-time Answer Evaluation**: Scores answers from 0–10 and provides structured feedback on strengths and areas for improvement.
- **📈 Dynamic Difficulty Scaling**: Automatically asks easier follow-up questions for lower scores (<5) and challenging questions for higher scores (>7).
- **🔊 Voice Synthesis (Text-to-Speech)**: Integrated browser Speech Synthesis for an immersive voice interview experience with visual animated avatar feedback.
- **🎨 Modern Dark Mode UI**: Built with a sleek, modern glassmorphism dark theme, badge indicators, responsive chat layout, and clean typography.
- **🛡️ Secure Architecture**: Decoupled frontend/backend architecture ensuring API keys remain protected on the backend.

---

## 🏗️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, CSS3 (Modern Glassmorphism & Micro-animations), Web Speech API
- **Backend**: Node.js, Express, `dotenv`, `cors`, `node-fetch`
- **AI Model**: Google Gemini 2.5 Flash API (`gemini-2.5-flash`)

---

## 📁 Repository Structure

```text
AI mock interviewer/
├── AiInterviewFrontend/           # React + TypeScript + Vite Frontend
│   ├── public/                    # SVG Avatars & Static Assets
│   ├── src/
│   │   ├── models/                # Data models & State Store
│   │   ├── viewmodels/            # MVVM Hooks (useInterviewVM)
│   │   ├── views/                 # UI Components (InterviewPage)
│   │   ├── App.tsx
│   │   ├── index.css              # Global Design Tokens & Styles
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── ai-interviewer-backend/        # Node.js + Express API Server
│   ├── src/
│   │   └── backend/
│   │       └── server.js          # Express Routes & Gemini Integration
│   ├── .env.example               # Environment Template
│   └── package.json
└── README.md                      # Documentation
```

---

## 🚀 Quickstart Guide

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Google Gemini API Key (Get one for free at [Google AI Studio](https://aistudio.google.com/))

### 1️⃣ Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd ai-interviewer-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in `ai-interviewer-backend/` based on `.env.example`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
   The backend server will start at `http://localhost:3000`.

### 2️⃣ Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd AiInterviewFrontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 📡 API Endpoints

### `POST /interview`

#### 1. Candidate Introduction (First Question Request)
**Request Body:**
```json
{
  "type": "intro",
  "text": "Hi, I am a frontend developer with 2 years of experience in React and TypeScript."
}
```

**Response:**
```json
{
  "question": "What is the difference between props and state in React?"
}
```

#### 2. Candidate Answer Evaluation & Next Question
**Request Body:**
```json
{
  "type": "answer",
  "question": "What is the difference between props and state in React?",
  "text": "Props are passed into a component from parent, while state is managed inside the component."
}
```

**Response:**
```json
{
  "score": 8,
  "strength": "Clearly explains ownership and data flow between parent and child components.",
  "improvement": "Mention that props are read-only while state is mutable using setState.",
  "question": "How does React handle state batching in version 18?"
}
```

---

## 📜 License

This project is open-source and available under the [ISC License](LICENSE).
