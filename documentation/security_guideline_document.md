# Security Guidelines for `codeguide-tasklist-pro`

This document outlines best practices and requirements to secure the **codeguide-tasklist-pro** starter kit, a Next.js 14 full-stack task list application. It aligns with industry-standard security principles to ensure your application is robust, maintainable, and trustworthy by design.

---

## 1. Security by Design & Secure Defaults
- **Embed security early:** Treat security as a core feature during design, coding, testing, and deployment.  
- **Principle of least privilege:** Grant every service, library, or user only the minimal permissions necessary.  
- **Defense in depth:** Layer controls so a failure in one area does not compromise the entire system.  
- **Secure configuration out of the box:** Keep all defaults locked down and require explicit opt-in for any weaker setting.

## 2. Authentication & Access Control
### 2.1 Clerk Integration
- **Strong authentication:** Leverage Clerk’s built-in MFA and password complexity policies.  
- **Session management:** Rely on Clerk’s secure, HTTP-only, `Secure`, and `SameSite` cookie settings.  
- **Logout & revocation:** Provide logout endpoints that destroy sessions server- and client-side.

### 2.2 Role-Based Access Control (RBAC)
- **Define roles & permissions:** Create `user`, `admin`, or `support` roles in your authorization logic.  
- **Enforce server-side checks:** On every API and Server Action, verify the user’s role before performing sensitive operations.

### 2.3 Supabase Row-Level Security (RLS)
- **Policy per operation:** Add RLS policies on `tasks` table for `SELECT`, `INSERT`, `UPDATE`, and `DELETE` where `auth.uid() = user_id`.  
- **Test RLS policies:** Write integration tests to confirm users cannot access others’ tasks.

## 3. Input Validation & Processing
- **Never trust client input:** Validate all fields server-side, including form data and query parameters.  
- **Prevent injection:** Use Supabase client methods instead of string-concatenated SQL.  
- **Sanitize HTML:** If you allow rich text in task descriptions, sanitize output with a library like DOMPurify.  
- **File uploads (if added):** Restrict file types, scan for malware, store outside `public/`, and validate filenames to prevent path traversal.

## 4. Data Protection & Privacy
### 4.1 Encryption
- **In transit:** Enforce HTTPS (TLS 1.2+) for all Next.js routes and external API calls (Clerk, Supabase, Stripe, OpenAI).  
- **At rest:** Supabase encrypts data at rest; verify your plan includes encryption.

### 4.2 Secrets Management
- **Avoid hardcoding secrets:** Use environment variables and `.env.local`.  
- **Use vaults:** For production, store sensitive keys (SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY) in a secrets manager (AWS Secrets Manager, HashiCorp Vault).  
- **Rotate keys:** Plan periodic key rotation and revoke compromised credentials immediately.

### 4.3 Logging & Error Handling
- **No sensitive data in logs:** Strip PII (emails, API keys) from server logs.  
- **Fail securely:** Show generic error messages to users and log full details only to secure monitoring systems.

## 5. API & Service Security
- **HTTPS enforcement:** Redirect all HTTP traffic to HTTPS in production (use `next.config.js` or hosting provider settings).  
- **Rate limiting:** Implement API rate limits (e.g., via a middleware like `express-rate-limit` or Vercel Edge functions) to prevent brute-force and DoS.  
- **CORS:** Restrict CORS to your own front-end domain.  
- **JWT verification (if used):** Validate `exp`, `iat`, and signature on all incoming tokens.  
- **Minimal response data:** Return only the fields required by the client (e.g., never return service role keys or internal flags).

## 6. Web Application Security Hygiene
- **CSRF protection:** Use Next.js built-in CSRF tokens or a package like `next-csrf` on all state-changing routes.  
- **Security headers:** Configure these via `next.config.js` or middleware:
  - `Strict-Transport-Security` (HSTS)
  - `Content-Security-Policy` to whitelist scripts/styles
  - `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: no-referrer-when-downgrade`
- **Secure cookies:** Ensure `HttpOnly`, `Secure`, and `SameSite=Strict` on any custom cookies.
- **Avoid sensitive data in client store:** Don’t keep tokens or PII in `localStorage` or `sessionStorage`.
- **Subresource Integrity (SRI):** If loading any third-party CDN scripts, include integrity hashes.

## 7. Infrastructure & Configuration Management
- **Harden servers:** Disable unused ports and services, change or remove default system accounts.  
- **Keep software updated:** Regularly patch OS, Node.js, Next.js, and all dependencies.  
- **Disable debug in production:** Turn off verbose logging, dev tools, and stack traces in client responses.  
- **Environment isolation:** Separate dev, staging, and production environments with distinct credentials and databases.

## 8. Dependency Management
- **Use vetted libraries:** Choose well-maintained packages with security track records.  
- **Lockfiles:** Commit `package-lock.json` or `yarn.lock` for reproducible builds.  
- **Automated scanning:** Integrate an SCA tool (e.g., GitHub Dependabot, Snyk) to detect and fix vulnerable dependencies.  
- **Minimize footprint:** Only install packages you need—avoid feature-bloat.

---

By following these guidelines, you will ensure that **codeguide-tasklist-pro** remains secure, resilient, and maintainable as you build out your full-stack task management SaaS application. Always review and test your security controls regularly, and stay informed on emerging threats and best practices.