# Tech Stack Document for `athletic-blue-fitness-tracker`

This document explains, in everyday language, the chosen technologies for the Athletic Blue Fitness Tracker starter template. It describes why each tool or library was selected and how it helps you build a modern, scalable fitness-tracking web app.

## 1. Frontend Technologies

Our user interface is built to be fast, accessible, and easy to customize. Here’s what we use:

- **Next.js 15 (App Router)**
  - The core React framework that powers our pages and server components.
  - Enables fast server-side rendering (SSR) and static generation of pages for snappy load times.

- **TypeScript**
  - Adds static types to JavaScript, catching errors (like typos in calorie calculations) before you even run the code.

- **Tailwind CSS v4**
  - A utility-first CSS framework that lets you style elements by applying ready-made classes.
  - Simplifies theming—just tweak your config to roll out the “athletic blue” color palette across the entire app.

- **shadcn/ui**
  - A library of accessible, pre-built React components (buttons, cards, dialogs, etc.).
  - Components integrate seamlessly with Tailwind, so you can customize their look to match your brand.

- **next-themes**
  - Manages light and dark mode switching automatically.
  - Stores the user’s preference so the theme persists across visits.

- **Interactive Chart & Table Components**
  - `chart-area-interactive.tsx` for rendering weekly calorie trends.
  - `data-table.tsx` for listing recent activity logs.
  - Both components are built with React and can be wired directly to your database data.

## 2. Backend Technologies

The backend handles user accounts, data storage, and business logic securely and reliably:

- **Better Auth**
  - A battle-tested authentication library that manages sign-up, sign-in, password resets, and secure sessions.
  - Ensures each user only sees their own fitness data.

- **Drizzle ORM**
  - A TypeScript-first Object-Relational Mapping tool to define database tables and queries in code.
  - Guarantees type safety when you create, read, update, or delete fitness logs (no more mismatch between your code and your database schema).

- **PostgreSQL**
  - A powerful, open-source relational database.
  - Stores structured data such as user profiles, activity types, timestamps, and calorie counts in tables.

- **Next.js Server Components & API Routes**
  - Fetch and manipulate data on the server for better performance and security.
  - API routes (under `/app/api`) handle form submissions and data fetches without exposing secrets to the browser.

## 3. Infrastructure and Deployment

We chose tools and platforms that make development smooth and ensure your app runs reliably in production:

- **Version Control: Git & GitHub**
  - Tracks code changes, lets you work in branches, and review pull requests before merging features.

- **Docker (local development)**
  - Containers replicate the production environment on your machine, simplifying setup and avoiding "it works on my machine" issues.

- **Turbopack**
  - A high-speed build system that replaces Webpack for Next.js, drastically reducing rebuild times while you develop.

- **Vercel**
  - The recommended hosting platform for Next.js apps.
  - Provides built-in CI/CD: every push to your GitHub repo automatically builds and deploys your app.
  - Offers a global CDN, so your pages and assets load quickly for users everywhere.

- **Environment Variables (`.env`)**
  - Keeps secrets like database credentials and authentication keys out of your code.
  - The provided `.env.example` shows which variables you need to supply in your own `.env` file.

## 4. Third-Party Integrations

While most of our stack is self-hosted or library-based, we rely on a few external services and tools:

- **Better Auth** (authentication service)
  - Handles email delivery for sign-up confirmation or password resets (via an SMTP provider you configure).

- **Vercel Analytics (optional)**
  - If you enable it, Vercel can track page views and performance metrics without extra setup.

- **Mail Provider**
  - Any SMTP-compatible service (SendGrid, Mailgun, etc.) to send transactional emails for account verification and password resets.

## 5. Security and Performance Considerations

We’ve built safeguards and optimizations into the stack so your users get a secure and smooth experience:

- **Secure Authentication**
  - Better Auth uses industry-standard hashing and session cookies to protect passwords and user sessions.

- **Server-Side Data Fetching**
  - Keeps your database credentials and business logic on the server, out of the browser.

- **Type Safety with TypeScript & Drizzle**
  - Prevents common bugs like mismatched field names or wrong data types in database queries.

- **Input Validation** (recommended)
  - Use a library like Zod to check that user inputs (e.g., workout duration, date) are valid before saving.

- **Performance**
  - **Turbopack** for fast incremental builds during development.
  - **Next.js SSR & static generation** to deliver content quickly on page load.
  - **Global CDN** via Vercel to cache assets and pages close to your users.

## 6. Conclusion and Overall Tech Stack Summary

This tech stack balances modern performance, developer productivity, and ease of customization. Here’s a quick recap:

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS v4, shadcn/ui, next-themes
- **Backend:** Better Auth, Drizzle ORM, PostgreSQL, Next.js Server Components & API Routes
- **Infrastructure:** Git/GitHub, Docker (local), Turbopack, Vercel (CI/CD + hosting)
- **Third-Party Services:** SMTP mail provider, optional Vercel Analytics
- **Security & Performance:** Secure sessions, server-side data fetching, type safety, input validation, CDN caching

These choices ensure you have a solid, extendable foundation for building a personalized fitness tracker—complete with secure user accounts, interactive dashboards, and a branded athletic blue theme. Happy coding!