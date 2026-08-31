# EduBridgeAI

## AI-Powered College Admissions Platform

EduBridgeAI is an AI-powered educational platform designed to help students
organize, prepare for, and navigate the college admissions process.

The platform brings multiple parts of the admissions journey into one
workspace, including university discovery, scholarship research, essay review,
resume analysis, interview preparation, admission planning, application
tracking, and personalized AI guidance.

---

## Overview

Applying to universities can require students to manage many separate tasks:

- researching universities
- evaluating academic fit
- finding scholarships and financial aid
- improving application essays
- preparing resumes
- practicing interviews
- planning application strategies
- tracking applications and deadlines

EduBridgeAI was built to bring these activities together into a single
application with persistent user data, AI-assisted analysis, authentication,
notifications, saved resources, and history tracking.

---

## Problem

Students preparing for college applications often use many disconnected
tools and websites for different parts of the process.

This can make it difficult to:

- organize application-related information
- understand areas of strength and weakness
- receive structured feedback
- keep track of previously generated recommendations
- manage scholarships and universities
- prepare consistently for interviews
- maintain a clear admission strategy

EduBridgeAI addresses this by combining these workflows into one platform.

---

## Solution

EduBridgeAI provides a centralized student workspace where users can:

1. create and maintain an admissions profile
2. receive AI-assisted university recommendations
3. compare universities
4. search for scholarship opportunities
5. review essays with AI
6. analyze resumes
7. practice admission interviews
8. generate personalized action plans
9. track applications
10. save universities and scholarships
11. revisit previous AI-generated analyses
12. receive notifications for completed platform activities

---

# Features

## AI Assistant

A conversational AI admission mentor that can help students think through
college admissions questions, application strategy, university research, and
related preparation.

---

## AI Essay Reviewer

Students can submit a college application essay for structured AI feedback.

The essay review system evaluates areas including:

- overall quality
- storytelling
- authenticity
- writing
- admissions impact
- strengths
- weaknesses
- grammar
- practical improvement suggestions
- final assessment

Essay reviews can also be saved and revisited through essay history.

---

## Resume Analyzer

Students can upload a resume for AI-powered analysis.

The resume analyzer evaluates areas including:

- ATS readability
- keyword optimization
- formatting
- education
- experience
- projects
- technical skills
- soft skills
- leadership
- grammar
- measurable achievements
- missing skills
- missing keywords
- improvement suggestions

The system also generates an ATS score and an overall resume score.

Uploaded resumes are temporarily processed by the backend for analysis.

---

## College Recommendation

The College Recommendation feature generates university recommendations based
on information such as:

- academic profile
- intended major
- SAT score
- financial circumstances
- university preferences
- other student profile information

Recommendations can be saved and revisited through recommendation history.

---

## College Matcher

College Matcher provides a separate university-matching workflow that evaluates
student information such as:

- country
- intended major
- academic percentage
- SAT score
- annual budget
- financial-aid requirements
- preferred university size
- research interests

The system generates personalized university recommendations with information
such as:

- match score
- category
- acceptance rate
- scholarship information
- personalized reasoning

---

## Scholarship Finder

Scholarship Finder helps students discover scholarship and financial-aid
opportunities based on their profile.

The feature can consider information such as:

- country
- intended major
- academic percentage
- SAT score
- family income
- financial-aid requirements

Scholarship results can be saved for later reference.

The platform also uses a set of verified scholarship information and official
links where available.

Users are advised to verify scholarship eligibility, deadlines, and requirements
with the official provider.

---

## AI Interview Coach

Students can practice college admission interviews using AI-generated interview
questions and feedback.

The interview functionality is designed to help students prepare for common
admission interview situations.

---

## Voice Interview

EduBridgeAI also includes a voice-based interview workflow using browser voice
input and speech capabilities.

The system can:

- present interview questions
- capture spoken responses
- evaluate responses with AI
- provide feedback
- generate interview-related results

---

## Action Plan

The Action Plan feature generates a personalized college-admission roadmap.

The generated plan includes:

- current strengths
- improvement areas
- five roadmap steps
- personalized final advice

Action plans can be saved and viewed later through Action Plan History.

---

## Admission Predictor

The platform includes an admission-prediction feature designed to provide
AI-assisted analysis of a student's profile.

The output is intended as educational guidance rather than a guarantee of an
admission decision.

---

## Admission Analytics

The platform includes admission analytics intended to help students understand
their progress and application readiness.

---

## Application Tracker

Students can organize and track university applications and related
application information.

---

## University Comparison

Students can compare universities and save previous comparison results.

---

## Saved Universities

Students can save universities from the recommendation and matching workflows
and access them from a dedicated saved-universities area.

---

## Saved Scholarships

Students can save scholarship opportunities and access them later from a
dedicated saved-scholarships area.

---

## History

EduBridgeAI provides history pages for several AI-powered workflows, including:

- essay reviews
- resume analyses
- university recommendations
- action plans
- interviews
- university comparisons

This allows users to revisit previous results instead of generating the same
analysis repeatedly.

---

## Notifications

EduBridgeAI includes a real-time notification system backed by Firestore.

Notifications can be generated for activities such as:

- essay reviews
- resume analyses
- scholarship searches
- college matching
- other admissions-related platform events

Notifications support:

- unread state
- read state
- mark-as-read
- mark-all-as-read
- deletion
- clearing all notifications
- category filtering

The application also synchronizes unread notification indicators across the
dashboard and sidebar.

---

# Authentication

EduBridgeAI uses Firebase Authentication.

The authentication system supports:

- email/password login
- Google sign-in
- email verification
- password reset
- authenticator-based two-factor authentication (TOTP)

Protected application pages require authentication.

---

# Security

The application includes multiple security-related mechanisms, including:

- authenticated user accounts
- email verification
- TOTP-based two-factor authentication
- protected frontend routes
- authenticated user-specific Firestore data
- backend request validation
- CORS configuration
- environment-based secret management
- temporary handling of uploaded resume files

API keys and Firebase Admin credentials are kept outside the source code through
environment variables.

---

# Technology Stack

## Frontend

- React
- Vite
- React Router
- Tailwind CSS
- Framer Motion
- Axios
- React Hot Toast
- Lucide React
- Heroicons
- Firebase client SDK

## Backend

- Node.js
- Express
- CORS
- dotenv
- Firebase Admin SDK
- Google Gemini API
- Multer
- pdf-parse

## Database and Authentication

- Firebase Authentication
- Cloud Firestore

## AI

EduBridgeAI uses Google's Gemini models through the Google GenAI integration
and backend AI utilities.

AI is used for features including:

- conversational guidance
- essay analysis
- resume analysis
- university recommendations
- scholarship recommendations
- interview analysis
- action-plan generation
- university comparison and related workflows

---

# Architecture

At a high level, the system is organized as:

```text
                    ┌──────────────────────┐
                    │      React App       │
                    │      Vite Frontend   │
                    └──────────┬───────────┘
                               │
                    HTTP / API Requests
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Node / Express     │
                    │      Backend         │
                    └──────────┬───────────┘
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
             ▼                 ▼                 ▼
      Firebase Admin      Gemini / AI       Application
      + Firestore          Services          Logic
             │
             ▼
      User-specific data