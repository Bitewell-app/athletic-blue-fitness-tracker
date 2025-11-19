# Backend Structure Document for Athletic-Blue Fitness Tracker

This document outlines the backend setup for the Athletic-Blue Fitness Tracker. It explains how each piece fits together in everyday terms, so anyone can understand how the system works.

## 1. Backend Architecture

### Overall Design

- The backend lives inside the same Next.js 15 project as the frontend. It uses Next.js’s App Router to expose API routes and server-side logic.  
- We follow a **modular structure**:
  - `/app/api` holds all API endpoints (for authentication, logging activities, fetching data).  
  - `/db` defines the database schema and handles data access with Drizzle ORM.  
  - `/app` and `/components` focus on UI and layout, leaving business logic in server files or route handlers.

### Key Frameworks and Patterns

- Next.js 15 (App Router) for routing, server components, and serverless functions  
- Better Auth for secure sign-up, sign-in, and session handling  
- Drizzle ORM for type-safe database access and migrations  
- TypeScript throughout to catch errors early and keep data handling consistent

### Scalability, Maintainability, Performance

- **Scalability:** Every API route becomes a serverless function on Vercel. They auto-scale based on incoming traffic.  
- **Maintainability:** Clear separation of API routes, database schema, and UI components. Adding new features (like a new data endpoint) only means adding a new file in `/app/api` or a new schema in `/db`.  
- **Performance:** Server components fetch data on the server, reducing bundle size on the client. Built-in Next.js caching and incremental static regeneration ensure fast responses for frequent reads.

## 2. Database Management

### Database Technology

- We use a **relational database (PostgreSQL)** for reliably storing structured fitness data.  
- Drizzle ORM sits on top of PostgreSQL, letting us define tables in TypeScript and run migrations automatically.

### Data Structure and Access

- Data is organized into normalized tables (e.g., users, activities, logs).  
- All reads and writes go through Drizzle, ensuring each query is type-checked against our schema.  
- Environment variables (in `.env`) hold database connection details. These never get checked into source control.

### Data Management Practices

- Schema versions are tracked in code and applied via Drizzle’s migration tool.  
- Backups and restores happen through the managed database provider’s dashboard (e.g., AWS RDS, Supabase).  
- Sensitive fields (like password hashes) never leave the server; our auth library handles hashing and verification.

## 3. Database Schema

Below is a human-readable summary, followed by SQL definitions.

### Human-Readable Schema

• **users**: Each person who uses the app.  
  – Unique ID, email, hashed password, timestamps  

• **activities**: Predefined or user-defined workout types.  
  – Name (e.g., Running, Swimming), description, optional calorie burn rate per minute  

• **logs**: Daily records of what the user did.  
  – Points back to a user and an activity, records duration, calories burned, date, and when it was created  

### SQL Schema (PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Activities table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  calorie_burn_rate NUMERIC(6,2), -- calories per minute
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Logs table
CREATE TABLE logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_id UUID REFERENCES activities(id),
  duration INTEGER NOT NULL,            -- in minutes
  calories_burned INTEGER NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```  

## 4. API Design and Endpoints

We follow a RESTful approach using Next.js API routes. Each route runs as a serverless function.

• **Authentication (Better Auth)**
  - `POST /api/auth/signup` → create a new user  
  - `POST /api/auth/signin` → verify credentials and start a session  
  - `POST /api/auth/signout` → clear the session  

• **User Data**
  - `GET /api/users/me` → fetch the currently logged-in user’s profile

• **Activities**
  - `GET /api/activities` → list all available activities  
  - `POST /api/activities` → add a new activity (optional admin route)  

• **Logs**
  - `GET /api/logs?userId=<id>&from=<date>&to=<date>` → fetch a user’s logs for a date range  
  - `POST /api/logs` → add a new activity log  
  - `PUT /api/logs/:logId` → update an existing log  
  - `DELETE /api/logs/:logId` → delete a log entry

Each endpoint verifies the user’s session, then uses Drizzle ORM to read or write data.

## 5. Hosting Solutions

• **Vercel**  
  - Runs the Next.js frontend and all API routes as serverless functions at the edge.  
  - Automatically distributes code globally, providing fast responses worldwide.  
  - Built-in CI/CD from Git pushes to the `main` branch.

• **Database (Managed PostgreSQL)**  
  - Options include AWS RDS, Supabase, ElephantSQL, or any cloud-hosted Postgres.  
  - Benefits: automated backups, high availability, and easy scaling.

• **Docker (Local Development)**  
  - A `docker-compose.yml` file spins up Postgres locally, matching the production schema.  
  - Ensures every developer runs the same environment.

## 6. Infrastructure Components

• **Load Balancing and CDN**  
  - Vercel’s global edge network handles traffic routing and static asset caching.  

• **Caching**  
  - Next.js leverages incremental static regeneration (ISR) for public data.  
  - We can introduce Redis or in-memory caching for hot endpoints (e.g., frequently accessed leaderboards).

• **Environment Management**  
  - `.env` file locally, and Vercel’s Environment Variables UI in production, keep secrets out of code.  

• **CI/CD Pipeline**  
  - GitHub Actions (optional) can run linting, tests, and `drizzle` migrations before deploying to Vercel.

## 7. Security Measures

• **Authentication & Authorization**  
  - Better Auth secures all sign-in/up flows and manages sessions with secure cookies.  
  - Protected API routes reject unauthorized requests.

• **Data Encryption**  
  - All traffic uses HTTPS/TLS.  
  - Managed Postgres encrypts data at rest by default.

• **Password Handling**  
  - Better Auth hashes and salts passwords with a strong algorithm (e.g., bcrypt or Argon2).

• **OWASP Protections**  
  - Next.js escapes output by default to prevent XSS.  
  - CSRF tokens are built into Better Auth or can be added to forms.  
  - Rate limiting can be configured at the edge (via Vercel or a third-party) to protect login endpoints.

## 8. Monitoring and Maintenance

• **Performance Monitoring**  
  - Vercel Analytics tracks response times and error rates for serverless functions.  
  - External tools like Sentry can capture runtime exceptions and stack traces.

• **Database Monitoring**  
  - Use the managed Postgres dashboard to view CPU, memory, query performance, and set up alerts.  

• **Logging**  
  - Console logs in each API route are collected by Vercel.  
  - For structured logs, integrate a solution like Logflare or Datadog.

• **Schema Migrations & Backups**  
  - Drizzle’s migration tooling applies schema changes in a versioned manner.  
  - Daily backups configured on the managed database ensure point-in-time restore.

• **Regular Updates**  
  - Keep dependencies up to date via automated tools (e.g., Dependabot).  
  - Schedule periodic reviews of Node.js, Next.js, and database versions.

## 9. Conclusion and Summary

The backend for Athletic-Blue Fitness Tracker is a modern, full-stack solution built inside Next.js 15. It combines:

- A **scalable** serverless API layer on Vercel  
- A **structured** PostgreSQL database managed by Drizzle ORM  
- **Secure** authentication via Better Auth  
- **Type-safe** development with TypeScript  

This setup meets the goals of supporting user accounts, logging workouts, and displaying personalized dashboards. It’s designed for easy extension—just add new tables or API routes as your fitness features grow.

With automated deployments, global CDN delivery, and clear separation of concerns, your team can focus on building unique fitness functionality rather than wrestling with infrastructure details.