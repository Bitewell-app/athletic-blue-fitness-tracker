# Project Requirements Document (PRD)

## 1. Project Overview

The Athletic Blue Fitness Tracker is a full-stack web application starter template built on Next.js 15. It provides the basic architecture for a personalized fitness tracker, complete with user accounts, data visualization, and a modern, customizable UI. The goal is to give developers a head start by bundling essential features like secure authentication, interactive dashboards, and light/dark theme support into a single, opinionated codebase.

This template is being built to accelerate the creation of personal fitness apps by handling boilerplate concerns so you can focus purely on fitness-specific features. Key objectives include:
- **Rapid Setup:** Instant boilerplate for auth, database, and UI.
- **Extensibility:** Easily add new fitness tables, forms, and charts.
- **Consistency:** A branded “athletic blue” theme with light/dark modes.
Success will be measured by how quickly a developer can launch a working tracker with personalized data and visualizations.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1):**
- Secure user sign-up and sign-in using Better Auth.
- Personalized dashboard showing weekly summaries via interactive chart and data table components.
- Light and dark theme switcher configurable in Tailwind.
- Core database schema for users, logs, and activities using Drizzle ORM + PostgreSQL.
- Forms and UI components (buttons, cards, dialogs) via shadcn/ui.
- Docker configuration for local development; Vercel deployment settings.

**Out-of-Scope (Later Phases):**
- Mobile apps or React Native support.
- Social sharing or community features.
- Third-party integrations (Strava, Apple Health).
- Advanced analytics or machine learning insights.
- Offline support or Progressive Web App (PWA) enhancements.

## 3. User Flow

A new user visits the app and lands on the sign-up page. They enter an email and password, and Better Auth handles account creation. After confirming via email (optional), they are redirected to their personal dashboard. Returning users can sign in and immediately see their fitness summary.

On the dashboard, the user sees a week-long calorie and activity trend in an interactive chart and a table of recent logs. They click a “Log Activity” button in the navigation sidebar, fill out a modal form (select activity type, duration, date), and submit. The app saves the entry to PostgreSQL via a Next.js server action, then updates the dashboard in real time.

## 4. Core Features

- **Authentication:** Better Auth for secure sign-up, sign-in, and session management.
- **Dashboard:** Interactive `chart-area-interactive` for weekly trends and `data-table` for log history.
- **Activity Logging:** Modal form to select activity, input duration & date, and submit.
- **Theming:** Light/dark mode toggle via `next-themes`; customizable athletic blue palette in Tailwind.
- **Database Schema:** Type-safe models for `users`, `activities`, and `logs` with Drizzle ORM.
- **UI Components:** Reusable forms, buttons, cards, dialogs from shadcn/ui.
- **Deployment & Dev Tools:** Docker setup for local, Turbopack for fast builds, Vercel deployment config.

## 5. Tech Stack & Tools

- **Frontend:** Next.js 15 with App Router, React, TypeScript.
- **Styling:** Tailwind CSS v4, shadcn/ui components, next-themes.
- **Backend:** Node.js server actions (built into Next.js), Better Auth for auth flows.
- **Database:** PostgreSQL accessed via Drizzle ORM (TypeScript-first ORM).
- **Build & Deploy:** Turbopack, Docker, Vercel.
- **Developer Tools:** VS Code (or any IDE), optional Cursor extension for AI-assisted coding.

## 6. Non-Functional Requirements

- **Performance:** Page load under 1s on average broadband, chart renders in <200ms.
- **Security:** TLS encryption everywhere, secure storage of auth tokens, input validation via Zod.
- **Scalability:** Handle 10k users with minimal refactoring; database indexing on `userId`, `date`.
- **Usability:** Responsive design for desktop and tablet; WCAG AA accessibility compliance.

## 7. Constraints & Assumptions

- Assumes environment variables for database and auth keys are correctly set via `.env`.
- Better Auth and PostgreSQL must be available in target deployment (e.g., Vercel).
- Chart and table components will accept data in prescribed shapes; incoming data must match.
- No offline or mobile-first modes in initial release.

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits:** If using hosted auth or DB, watch for request quotas; implement retries/backoff.
- **DB Migrations:** Drizzle’s CLI migrations may require manual syncing; maintain migration scripts carefully.
- **Theming Conflicts:** Customizing Tailwind palette may clash with shadcn/ui defaults; test all components after tweaks.
- **Error Handling:** Out-of-the-box example lacks full form error feedback; plan to add try/catch and user-friendly messages.
- **Data Validation:** Rely on Zod or similar library to validate form inputs on both client and server to avoid bad records.

---

This document serves as the single source of truth for building, extending, and maintaining the Athletic Blue Fitness Tracker. All subsequent technical specifications should reference these requirements to ensure consistency and completeness.