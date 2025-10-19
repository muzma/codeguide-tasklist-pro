# Backend Structure Document - codeguide-tasklist-pro

This document describes the backend architecture, hosting solutions, and infrastructure components for the CodeGuide Starter Pro full-stack task list application. It uses everyday language to ensure clarity for both technical and non-technical readers.

## 1. Backend Architecture

Overall, the backend follows a modern serverless, JAMstack-influenced design. It combines a Node.js application (via Next.js 14) with a Backend-as-a-Service (BaaS) platform (Supabase). Key patterns and frameworks include:

- Next.js 14 App Router and Server Actions for server-side logic, routing, and API endpoints.  
- Clerk for user authentication and identity management.  
- Supabase as the primary database, real-time engine, and authentication backend (leveraging PostgreSQL).  
- Stripe for payment and subscription events via webhooks.  
- Modular utilities and hooks (organized under `utils/` and `hooks/`) to isolate business logic.  

This architecture supports:

- **Scalability**: Serverless functions on Vercel auto-scale based on traffic; Supabase scales PostgreSQL horizontally and vertically behind the scenes.  
- **Maintainability**: Clear separation of concerns—authentication, database operations, UI components, and payment logic live in their own folders.  
- **Performance**: Server Components in Next.js deliver minimal JavaScript to the client, while Supabase’s real-time subscriptions ensure instant updates without polling.  

## 2. Database Management

The project uses PostgreSQL through Supabase, a managed BaaS platform that provides:

- **Relational storage**: Core data in a PostgreSQL database.  
- **Real-time subscriptions**: Instant updates pushed to clients when data changes.  
- **Row Level Security (RLS)**: Policies to enforce that users can only access their own data.  

Data management practices include:

- Storing tasks, users, and subscription metadata in separate tables.  
- Organizing SQL migrations under `supabase/migrations/` to version schema changes.  
- Enforcing RLS policies such as `auth.uid() = user_id` on the `tasks` table.  
- Using environment variables (via `.env`) to store database URLs, service keys, and secrets.  

## 3. Database Schema

Human-readable overview:

- **users**: Managed by Clerk/Supabase Auth; stores user identity, email, and profile data.  
- **tasks**: Each record represents one task. Links to a user and tracks title, description, status, and timestamps.  
- **stripe_products** & **stripe_subscriptions**: Mirror Stripe catalog and subscription state for billing and feature gating.

Sample SQL schema (PostgreSQL):

```sql
-- users table is managed by Supabase Auth; no manual migration needed

-- tasks table
CREATE TABLE public.tasks (
    id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      uuid        NOT NULL,
    title        text        NOT NULL,
    description  text        DEFAULT '',
    is_completed boolean     DEFAULT false,
    created_at   timestamp   NOT NULL DEFAULT now(),
    updated_at   timestamp   NOT NULL DEFAULT now()
);

-- Foreign key linking tasks to users
ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_user_fkey
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;

-- Row Level Security policy for tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their tasks"
  ON public.tasks
  FOR ALL
  USING ( auth.uid() = user_id );
```  

## 4. API Design and Endpoints

The application uses Next.js Server Actions and API routes to implement backend endpoints. Communication between frontend and backend follows a RESTful style.

Key endpoints:

- **/api/tasks**  
  • GET: List tasks for the authenticated user.  
  • POST: Create a new task.  
  • PATCH /api/tasks/[id]: Update a specific task (e.g., toggle completion).  
  • DELETE /api/tasks/[id]: Remove a specific task.  

- **/api/webhooks/stripe**  
  • POST: Receives Stripe events (invoice payments, subscription updates) to grant or revoke access to premium features.  

- **/api/openai/suggestions** (optional)  
  • POST: Sends task context to the OpenAI API for smart task suggestions or categorization.  

Each endpoint:

- Validates the user session via Clerk.  
- Uses the Supabase client (`supabaseClient` for user-level operations, `supabaseAdmin` for admin tasks) to interact with the database.  
- Returns JSON responses with appropriate HTTP status codes.  

## 5. Hosting Solutions

- **Frontend & Serverless API**: Hosted on Vercel.  
  • Benefits: Zero-configuration deployments, auto-scaling, global CDN, built-in analytics, and preview URLs.  

- **Database & Auth**: Managed by Supabase Cloud.  
  • Benefits: Fully managed PostgreSQL with automatic backups, high availability SLA, and real-time support.  

- **Authentication**: Clerk Cloud.  
  • Benefits: Easy signup/signin UI, OAuth/social logins, session management, and secure JWT tokens.  

- **Payments**: Stripe Cloud.  
  • Benefits: PCI DSS compliance, global payment methods, subscription billing, and a robust webhook system.  

## 6. Infrastructure Components

- **Load Balancers & Edge Network**: Provided by Vercel’s global edge infrastructure, routing traffic to the nearest serverless instance.  
- **Content Delivery Network (CDN)**: Static assets (images, CSS, JS) served via Vercel’s built-in CDN.  
- **Caching Mechanisms**:  
  • Next.js caching for Server Components.  
  • TanStack React Query for client-side data caching and background refetching.  
  
- **Real-time Channels**: Supabase Realtime pushes task updates instantly to subscribed clients.  

## 7. Security Measures

- **Authentication & Authorization**:  
  • Clerk issues secure tokens and session cookies.  
  • Supabase RLS enforces data isolation so each user sees only their tasks.  
- **Data Encryption**:  
  • HTTPS/TLS for all network traffic.  
  • Encryption at rest in Supabase’s managed PostgreSQL.  
- **Environment Variables**:  
  • Secrets (API keys, service-role keys) stored in Vercel’s Environment Variables or a .env file locally.  
- **Webhook Security**:  
  • Stripe webhooks verified by signature to prevent forged events.  
- **Regulatory Compliance**:  
  • Stripe handles PCI compliance.  
  • GDPR-friendly data handling via user consent and data policies in Clerk.  

## 8. Monitoring and Maintenance

- **Logging & Error Tracking**:  
  • Vercel’s built-in logs for serverless functions.  
  • Supabase Logs dashboard for database queries and errors.  
  • (Optional) Integration with Sentry or Logflare for application-level error monitoring.  

- **Performance Monitoring**:  
  • Vercel Analytics for request durations and throughput.  
  • Supabase has query performance insights.  

- **Backup & Recovery**:  
  • Supabase automated daily backups with point-in-time recovery.  

- **Maintenance Strategy**:  
  • Routine dependency updates via automated PRs (e.g., Dependabot).  
  • Regular testing of RLS policies and CRUD operations.  
  • Scheduled reviews of Stripe webhooks and subscription logic.  

## 9. Conclusion and Overall Backend Summary

The backend for codeguide-tasklist-pro uses a serverless Next.js application on Vercel, powered by Supabase’s managed PostgreSQL, Clerk for authentication, and Stripe for billing. This combination delivers a scalable, secure, and cost-effective backend tailored to a SaaS task list product. Key strengths:

- **Rapid development**: Out-of-the-box user management, payments, and real-time data.  
- **Robust security**: RLS policies, encrypted communication, and PCI-compliant payments.  
- **High performance**: Global CDN, serverless auto-scaling, and client-side caching.  

This setup lets developers focus on building unique features—like AI-powered task suggestions—without worrying about core infrastructure. It provides a clear, maintainable foundation that can grow with user demand and new business requirements.