# Project Requirements Document (PRD)

## 1. Project Overview

CodeGuide TaskList Pro is a fully opinionated Next.js 14 starter kit designed to accelerate the development of a SaaS task management application. It provides out-of-the-box user authentication via Clerk, a PostgreSQL database with real-time capabilities powered by Supabase, and subscription handling through Stripe. On top of that, it offers a modern UI built with Tailwind CSS and `shadcn/ui`, plus hooks for animations (Framer Motion) and efficient data fetching (TanStack React Query). This boilerplate handles all the foundational concerns—security, data storage, payment processing—so you can focus on crafting a unique user experience.

The main goal of building this starter kit is to eliminate repetitive setup tasks and enforce industry best practices from day one. Key success criteria include:

- A secure, private task list for each user, enforced by Supabase’s Row Level Security (RLS).
- A seamless subscription workflow that lets you unlock premium features via Stripe.
- A responsive, accessible UI scaffolded with reusable components.
- Clear extension points for core CRUD operations and future AI-powered enhancements.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (v1.0):**
- Next.js 14 App Router with Server Actions for form handling.
- Clerk-based user sign-up, sign-in, profile management.
- Supabase integration: migrations for a `tasks` table, RLS policies `(auth.uid() = user_id)`, and real-time subscriptions.
- CRUD operations for tasks (create, read, update, delete) via Next.js Server Actions and Supabase helper functions.
- Stripe integration: product & price configuration, subscription checkout, webhook handling to grant/revoke access.
- UI scaffold: Tailwind CSS + `shadcn/ui` components (`Button`, `Dialog`, `Form`, `Input`, `Checkbox`).
- Data fetching & caching with TanStack React Query.
- Basic OpenAI API utility stubs for future AI features.
- Error handling with toast notifications and form validation.

**Out-of-Scope (Phase 2+):**
- Team collaboration or multi-user task sharing.
- Advanced analytics dashboards or reporting.
- Mobile-specific apps (React Native / SwiftUI).
- Offline mode or local caching beyond Supabase’s real-time sync.
- Multi-language (i18n) support.
- Single sign-on (SSO) or enterprise authentication.
- In-depth performance tuning (beyond default Next.js optimizations).

## 3. User Flow

A new user lands on the public homepage and clicks “Get Started”. They sign up using Clerk (email/password or social login). Upon successful authentication, they are redirected to the `/dashboard` route, which displays an empty task list with a prominent “Add Task” button. The sidebar shows navigation links (Dashboard, Profile, Billing). The header displays their name and a logout option.

When the user clicks “Add Task,” a modal dialog opens (using `shadcn/ui`). They fill out fields—title, description, due date—and submit. A Next.js Server Action calls a Supabase helper to insert the task tied to their user ID. TanStack React Query invalidates and refetches the task list, instantly rendering the new item. If the user tries a premium feature (e.g., unlimited tasks or AI suggestions) without a valid subscription, they see an upsell modal powered by Stripe’s Checkout API.

## 4. Core Features

- **Authentication & Authorization**: Clerk for secure sign-up/sign-in and frontend session management. Supabase RLS to isolate user data.
- **Task CRUD**: Next.js Server Actions + Supabase helper functions (`createTask`, `fetchTasksByUserId`, `updateTaskStatus`, `deleteTask`).
- **Real-time Updates**: Supabase subscription listening to `tasks` table changes to push live updates.
- **Subscription & Billing**: Stripe integration for product/pricing setup, Checkout session, and webhook handling in `app/api/webhooks/route.ts`.
- **UI Components**: Tailwind CSS + `shadcn/ui` for forms, dialogs, buttons, inputs, and checkboxes. Framer Motion for animations.
- **Data Fetching & Caching**: TanStack React Query for query caching, optimistic updates, and refetching.
- **AI Integration (Stub)**: Placeholder utilities to call OpenAI for future smart task suggestions or categorization.
- **Type Safety**: TypeScript throughout, including custom types in `types/database.types.ts`.
- **Error Handling & Notifications**: Global toast hook for success/error messages.

## 5. Tech Stack & Tools

- **Frontend**: Next.js 14 (App Router + Server Actions), React, TypeScript, Tailwind CSS, `shadcn/ui`, Framer Motion.
- **Backend / BaaS**: Supabase (PostgreSQL, RLS, real-time subscriptions), Clerk (authentication), Stripe (subscriptions & payments).
- **Data Management**: TanStack React Query.
- **AI**: OpenAI API utility stubs (future integration).
- **Tools & Plugins**: VS Code, Tailwind CSS IntelliSense, Supabase VS Code extension, Clerk VS Code extension, Prisma CLI (if needed for migrations), `dotenv` for managing environment variables.

## 6. Non-Functional Requirements

- **Performance**: Dashboard initial load < 1s on 3G. Task queries respond < 200ms.
- **Security**: HTTPS everywhere; RLS enforced on `tasks` table; secure storage of API keys in environment variables; CSRF/XSS mitigation via Next.js defaults.
- **Compliance**: GDPR-ready consent for user data; PCI compliance handled by Stripe.
- **Usability**: WCAG AA accessibility; mobile-responsive layout; clear error messages.
- **Scalability**: Architected for 100k+ users; stateless frontends; horizontally scalable Supabase.
- **Reliability**: 99.9% uptime SLA for core services; retry logic for webhooks.

## 7. Constraints & Assumptions

- Must use Next.js 14 with the App Router and Server Actions.
- A Supabase project with RLS enabled and a Stripe account must be provisioned before development.
- Clerk and Supabase billing tiers support real-time subscriptions and webhooks.
- Environment variables managed via `.env.local`; secrets never committed to source control.
- Team familiar with TypeScript and React.

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits**: Supabase free tier has row-subscription limits; consider back-off strategies or plan upgrades.
- **Stripe Webhook Reliability**: Webhook retries must be idempotent; use unique event IDs to avoid duplicate processing.
- **RLS Policy Gaps**: Incorrect RLS setup can expose data; write automated tests to validate policies.
- **Real-time Update Storms**: Multiple simultaneous updates may flood the client; debounce UI updates or batch re-renders.
- **Type Drift**: Database migrations out of sync with TypeScript types; enforce migration checks in CI.

**Mitigation Guidelines:**
- Implement exponential back-off and circuit breaker patterns for API calls.
- Write end-to-end tests covering task creation and subscription flows.
- Use Supabase’s policy simulator and automated tests to ensure RLS correctness.
- Add CI hooks that run lint, type checks, and migration validations on every pull request.