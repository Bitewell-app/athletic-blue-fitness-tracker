# Security Guidelines for `athletic-blue-fitness-tracker`

This document provides comprehensive, actionable security guidance for developers extending or deploying the `athletic-blue-fitness-tracker` Next.js starter template. It integrates core security principles (security by design, least privilege, defense in depth) and addresses the project’s specific technologies (Next.js 15, Better Auth, Drizzle ORM, PostgreSQL, Tailwind CSS, shadcn/ui).

---

## 1. Security by Design & Secure Defaults

- Embed security considerations at every stage: design, implementation, testing, and deployment.  
- Ship with secure defaults: enforce HTTPS, secure cookie flags, strict CORS, and hardened headers out of the box.  
- Adopt a “zero trust” mindset—treat every component, library, and user input as untrusted until verified.

## 2. Authentication & Access Control

### 2.1 Better Auth Configuration
- **Strong Password Policies**: require minimum length (e.g., 12 characters), mixed character types, and disallow common passwords.  
- **Secure Storage**: Better Auth should use bcrypt or Argon2 with per-user salts.  
- **Account Recovery**: implement email verification and secure password reset flows.

### 2.2 Session Management & JWT
- **Session Tokens**: either use server-side sessions stored in a secure, HttpOnly, Secure, `SameSite=Strict` cookie, or properly signed JWTs:  
  - Validate signature, `exp`, and `iat` claims on every request.  
  - Rotate or renew tokens periodically.  
- **Idle & Absolute Timeouts**: enforce both idle (e.g., 15 min) and absolute (e.g., 24 h) session timeouts.  
- **Logout & Revocation**: provide an endpoint to revoke active sessions or tokens immediately.

### 2.3 Role-Based Access Control (RBAC)
- Define at least two roles (`user`, `admin`) and tailor permissions:  
  - `user`: create/read/update own logs and profile.  
  - `admin`: manage user accounts and global settings.  
- Enforce authorization checks on every API route (server-side) before performing sensitive operations.

## 3. Input Handling & Output Encoding

- **Server-Side Validation**: use a schema library like Zod on both client and server to validate:
  - Activity logs: positive numeric `duration`, valid `activityType`, valid `date`.  
  - Profile updates: sanitized `username`, `bio`, etc.
- **Prevent Injection**:
  - Use Drizzle ORM (parameterized queries) to avoid SQL injection.  
  - Sanitize any dynamic HTML (e.g., if you allow user-generated content) or restrict to markdown with a safe renderer.
- **Output Encoding**: escape or encode any user-supplied data in React components to prevent XSS attacks.

## 4. Data Protection & Privacy

- **Encrypt In Transit**: enforce HTTPS (TLS 1.2+) for all domain endpoints, API routes, and database connections.  
- **Encrypt At Rest**: enable PostgreSQL’s data-at-rest encryption or rely on encrypted storage volumes.  
- **Secret Management**: do not hardcode secrets. Use environment variables combined with a secrets manager (e.g., AWS Secrets Manager, Vault).  
- **PII Minimization**: store only necessary personal data. Mask or hash PII (e.g., email addresses) when possible.  
- **Logging & Monitoring**: redact sensitive fields (`password`, `tokens`) from logs. Implement structured logging (JSON) for audit and traceability.

## 5. API & Service Security

- **Rate Limiting & Throttling**: apply per-IP or per-user rate limits on login and activity-logging endpoints to mitigate brute-force and abuse.  
- **CORS Policy**: configure Next.js to allow only your front-end origin (e.g., `https://yourdomain.com`).  
- **HTTP Methods**: restrict endpoints to appropriate verbs: GET for reads, POST for creation, PUT/PATCH for updates, DELETE for removals.  
- **API Versioning**: prefix routes with `/api/v1/` to enable safe changes and deprecate old versions.

## 6. Web Application Security Hygiene

- **CSRF Protection**: use anti-CSRF tokens (NextAuth.js or custom synchronizer tokens) on state-changing requests (POST/PUT/DELETE).  
- **Security Headers**: configure these in `next.config.js` or via a middleware:
  - Content-Security-Policy (restrict scripts, fonts, styles).  
  - Strict-Transport-Security (max-age=63072000; includeSubDomains).  
  - X-Content-Type-Options: `nosniff`.  
  - X-Frame-Options: `DENY`.  
  - Referrer-Policy: `strict-origin-when-cross-origin`.
- **Secure Cookies**: set `HttpOnly`, `Secure`, and `SameSite=Strict` or `Lax` on session cookies.
- **Client-Side Storage**: avoid storing sensitive tokens in `localStorage` or `sessionStorage`.

## 7. Infrastructure & Configuration Management

- **Docker Hardening**:
  - Use minimal base images (e.g., `node:18-alpine`).  
  - Run processes as a non-root user.  
  - Scan container images with tools like Trivy.
- **Server Hardening**:
  - Disable unused ports and services.  
  - Keep OS and packages up to date.  
- **Environment Separation**: maintain distinct environments (development, staging, production) with separate credentials and configurations.
- **Disable Debug in Prod**: ensure `NODE_ENV=production` and remove verbose error pages and stack traces from user-facing responses.

## 8. Dependency Management

- **Lockfiles**: commit `package-lock.json` or `yarn.lock` for deterministic installs.  
- **Regular Updates**: schedule dependency reviews and upgrades (e.g., monthly).  
- **Automated Scanning**: integrate SCA tools (e.g., Dependabot, GitHub Advanced Security) to detect and alert on known vulnerabilities.  
- **Minimize Footprint**: only install required packages to reduce attack surface.

## 9. Testing & CI/CD Security

- **Static Analysis**: include ESLint with security plugins (eslint-plugin-security).  
- **Dynamic Analysis**: run end-to-end tests (e.g., with Playwright) to validate flows and guardrails.  
- **Secret Scanning**: integrate tools like GitGuardian or git-secrets to catch accidental credentials in commits.  
- **Pipeline Hardening**: require code review and passing security checks before merge; sign commits and tags where possible.

## 10. Next Steps & Continuous Improvement

- Document an incident response plan and assign roles.  
- Perform periodic threat modeling exercises as the fitness-tracker features evolve.  
- Schedule regular security audits and pentests to validate controls.  
- Encourage a culture of security awareness: threat hunting, bug bounties, or responsible disclosure.

---

By following these guidelines, your `athletic-blue-fitness-tracker` application will be built on a resilient, secure foundation—ready to protect user data and maintain trust as it scales.
