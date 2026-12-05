# AI Interview Prep

An AI-powered interview preparation platform designed to help users practice technical and behavioral interview questions, receive structured feedback, and improve their interview performance.

## Overview

AI Interview Prep aims to simulate a real interview experience by generating interview questions, evaluating user responses against structured scoring rubrics, and providing actionable feedback.

The project is being developed as a full-stack web application with an emphasis on AI integration, REST API development, and responsive user interfaces.

## Features

- Behavioral and technical interview practice
- Interview questions with contextual hints
- Rubric-based evaluation on a 10-point scale
- AI-powered answer evaluation and feedback
- Improved answer suggestions
- Interview attempt history
- Responsive and interactive user interface

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web development framework |
| React | Frontend components and state management |
| TypeScript | Type-safe frontend and backend development |
| Tailwind CSS | UI styling and responsive design |
| OpenAI API | AI-powered question generation and evaluation |
| Node.js | Server-side runtime |
| Git & GitHub | Version control |

## System Architecture

The application follows a client-server architecture in which the frontend communicates with backend API routes. The backend handles request processing, AI integration, and structured responses.

**Application workflow:**

1. The user selects an interview category.
2. The frontend sends a POST request to the backend API.
3. The backend processes the request and returns interview content.
4. The user submits an answer for evaluation.
5. The system provides rubric-based scores and personalized feedback.

## Getting Started

### Prerequisites

- Node.js
- npm
- OpenAI API key for AI-powered functionality

### Installation

Clone the repository:

`git clone https://github.com/njohn2025/AI-interview-prep.git`

Navigate to the project directory:

`cd AI-interview-prep`

Install dependencies:

`npm install`

Create a `.env.local` file in the root directory and configure your API key:

`OPENAI_API_KEY=your_api_key_here`

Start the development server:

`npm run dev`

Open http://localhost:3000 in your browser.

## Development Roadmap

- [x] Initialize Next.js application
- [x] Build interactive frontend
- [x] Implement backend API routes
- [x] Define structured question and scoring rubrics
- [ ] Expand AI-generated interview questions
- [ ] Refine AI-powered answer evaluation
- [ ] Improve interview history management
- [ ] Implement user authentication
- [ ] Integrate a persistent database
- [ ] Deploy the application publicly

## Learning Objectives

This project provides hands-on experience with:

- Full-stack software development
- REST API design and integration
- Large language model integration
- Asynchronous programming
- Prompt engineering
- Structured JSON responses
- React state management
- Error handling and input validation
- Secure API key management

## Project Status

**Currently in active development.**

The application is being continuously improved with additional functionality, enhanced AI integration, and user experience improvements.

## Author

Developed by Neil John.

GitHub: [njohn2025](https://github.com/njohn2025)
