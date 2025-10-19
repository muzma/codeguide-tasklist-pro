# Frontend Guideline Document for codeguide-tasklist-pro

This document outlines the frontend architecture, design principles, and technologies used in the **codeguide-tasklist-pro** starter project. It’s written in everyday language so that anyone can understand how the frontend is set up and extended.

## 1. Frontend Architecture

### Overview
- **Framework**: Next.js 14 with App Router. We use server and client components to speed up initial page loads and streamline data fetching.
- **Libraries**:
  - **Clerk** for user authentication and session management.
  - **Supabase** as our backend-as-a-service and real-time PostgreSQL database.
  - **TanStack React Query** for efficient data fetching, caching, and synchronization.
  - **Tailwind CSS** & **shadcn/ui** for styling and pre-built UI components.
  - **Framer Motion** for smooth, declarative animations.
  - **Stripe** for payment and subscription handling.
  - **OpenAI** client utilities for AI-driven features.

### Scalability & Maintainability
- **Modular Structure**: The code is split into logical folders (`app/`, `components/`, `utils/`, `lib/`, `hooks/`) so new features plug in easily.
- **Component-Based**: UI elements live in `components/`, making them reusable and testable.
- **Type Safety**: TypeScript types in `types/` and Supabase migrations ensure consistency between your database and code.

### Performance
- **Server Components**: Key routes rendered on the server for faster loads.
- **React Query**: Reduces unnecessary network calls with intelligent caching and background updates.
- **Code Splitting**: Next.js automatically splits your bundles by route.
- **Lazy Loading**: Non-critical components and assets can be loaded on demand.

## 2. Design Principles

### Usability
- **Clear Flows**: Simple forms and buttons guide users through adding, editing, and managing tasks.
- **Feedback**: Toast notifications and loading states keep users informed of progress or errors.

### Accessibility
- **Semantic HTML**: Using proper elements (`<button>`, `<form>`, etc.) for screen-reader support.
- **Keyboard Navigation**: All interactive components support focus, keyboard shortcuts, and ARIA attributes.
- **Color Contrast**: Ensures readability for users with visual impairments.

### Responsiveness
- **Mobile-First**: Styles adapt to small screens before scaling up.
- **Fluid Layouts**: Flexible containers and grid systems provide consistent experiences across devices.

## 3. Styling and Theming

### Styling Approach
- **Utility-First CSS**: Tailwind CSS for rapid styling without writing custom, low-level CSS.
- **Component Styles**: `shadcn/ui` components come pre-styled but are fully customizable via Tailwind classes.
- **CSS Variables**: If you need dynamic theming, define colors and spacing in `:root` and reference them in your Tailwind config.

### Theming
- **Light & Dark Modes**: Toggle themes by adding a `dark` class on the `<html>` element. Tailwind’s `dark:` prefix handles color swaps.
- **Consistent Look**: All components share the same color variables and spacing scale.

### Visual Style
- **Design Style**: Modern flat design—clean surfaces, minimal shadows, clear typography.
- **Color Palette**:
  - Primary: #6366F1 (indigo-500)
  - Secondary: #10B981 (emerald-500)
  - Accent: #D946EF (fuchsia-600)
  - Background: #F9FAFB (gray-50)
  - Surface: #FFFFFF (white)
  - Text Primary: #1F2937 (gray-800)
  - Text Secondary: #4B5563 (gray-600)
  - Error: #EF4444 (red-500)

- **Font**: Inter (system font stack fallback). Add in `tailwind.config.js`:
  ```js
  module.exports = {
    theme: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
    },
  }
  ```

## 4. Component Structure

### Organization
- `components/` – All shared UI bits (buttons, dialogs, forms).
- `components/ui/` – shadcn/ui base components (e.g., `Dialog.tsx`, `Form.tsx`).
- `components/task/` – Task-specific pieces (`TaskList.tsx`, `TaskItem.tsx`).

### Reuse & Maintainability
- Keep components **small** and **focused** (one responsibility each).
- **Props** define behavior and appearance; avoid hidden side effects.
- **Storybook** (optional) can document components and showcase variants.

## 5. State Management

### Data Fetching & Caching
- **TanStack React Query** handles server state:
  - `useQuery` for fetching tasks.
  - `useMutation` for creating, updating, deleting tasks.
  - Automatic cache invalidation on mutations.

### Local Component State
- Use React’s `useState` or `useReducer` for UI-only state (dialogs open/close, form values).

### Global State (Optional)
- For truly global UI state (e.g., theme, toasts), use React Context or lightweight libraries like Zustand.

## 6. Routing and Navigation

- **Next.js App Router** (`app/` directory).
- **File-Based Routes**: Each folder in `app/` (e.g., `app/dashboard`, `app/settings`) maps to a URL.
- **Layouts**: Define shared UI (e.g., header, sidebar) in `app/layout.tsx`.
- **Nested Routing**: Compose layouts and pages for deep navigation structures.
- **Client-Side Navigation**: Use Next’s `Link` component for instant transitions.

## 7. Performance Optimization

- **Code Splitting**: Next.js splits code at route boundaries.
- **Lazy Import**: Dynamic-import heavy components (e.g., charts, maps) only when needed.
- **Image Optimization**: Use Next’s `<Image>` for automatic resizing and modern formats.
- **Font Loading**: Self-host or use Next’s `next/font` for efficient font loading.
- **Asset Compression**: Gzip or Brotli via hosting provider to reduce bundle sizes.

## 8. Testing and Quality Assurance

### Unit & Integration Tests
- **Jest** + **React Testing Library** for:
  - Component rendering and interaction.
  - Utility functions and custom hooks.

### End-to-End Tests
- **Playwright** (or **Cypress**) for full user flows:
  - Sign up, sign in, and task CRUD operations.
  - Subscription purchase flow via Stripe test key.

### Quality Tools
- **ESLint** with TypeScript rules.
- **Prettier** for consistent code formatting.
- **Lint Staged** & **Husky** to enforce checks on commits.
- **CI Pipeline**: Run tests and lint on each pull request.

## 9. Conclusion and Overall Frontend Summary

This frontend guideline lays out a clear path for building a modern, scalable task list application using **Next.js 14**, **Tailwind CSS**, **Clerk**, **Supabase**, and other key libraries. By following these principles and structures, you ensure:

- **Scalability** through modular architecture and server components.
- **Maintainability** with clear folder organization, component reuse, and type safety.
- **Performance** via React Query, code splitting, and built-in Next.js optimizations.
- **Quality** through automated testing, linting, and accessibility practices.

When you start customizing for your task list features—defining the `tasks` table, implementing RLS policies, and building out UI components—you’ll have a rock-solid foundation that takes care of authentication, database access, styling, and more. Happy coding!