# App Flow Document for codeguide-tasklist-pro

## Onboarding and Sign-In/Sign-Up

When a new user arrives at the application, they are first greeted by a landing page where they see options to sign in or sign up. The landing page is served by the Next.js App Router and displays a brief introduction to the task list features along with two buttons labeled “Sign In” and “Create Account.” Clicking either button opens Clerk’s hosted authentication widget as an overlay. The user can register by providing an email and password or by choosing a social login option such as Google or GitHub. Once the user submits the sign-up form, Clerk verifies the credentials and sends a confirmation email. After clicking the email link, the user is redirected back into the app and automatically signed in. Returning users select “Sign In,” enter their credentials or use social login, and are taken directly into the app. If a user forgets their password, they can click “Forgot Password” in the sign-in form, enter their email, receive a reset link, and choose a new password before being routed back to the sign-in screen. A sign-out link is available in the header of every page once the user is authenticated, which ends the session and returns them to the landing page.

## Main Dashboard or Home Page

After successful sign-in, the user lands on the dashboard located at `/dashboard`. At the top of the page, a header displays the app logo on the left and the user’s avatar with a dropdown menu on the right. The sidebar on the left provides navigation links labeled “My Tasks,” “Analytics,” and “Subscription.” The central area shows the current task list. At the bottom right corner, a floating “Add Task” button invites the user to create a new task. The footer remains fixed and includes links to documentation, support, and legal pages. From here, the user can click any sidebar link to navigate to specialized sections of the app or use the header menu to access their profile or sign out.

## Detailed Feature Flows and Page Transitions

### Task List View and Navigation

When the user clicks “My Tasks” in the sidebar, the application loads the list of tasks associated with that user from Supabase via a Server Action. The tasks appear as individual cards or rows showing title, due date, status, and an ellipsis menu for actions. Clicking on a task row transitions to an in-place edit mode or opens a modal depending on screen size. The user may also switch between views, such as list view or kanban-style board, by selecting view options in the header toolbar.

### Creating a New Task

Tapping the “Add Task” button presents a `Dialog` component from shadcn/ui. The dialog contains a form with fields for title, description, due date, and a checkbox for marking the task as high priority. When the user fills out the form and clicks “Save,” a Next.js Server Action submits the data, calling a helper function in `utils/supabase/server.ts` to insert a new task row linked to the user’s ID. Once saved, the Server Action triggers revalidation and React Query automatically refetches the task list. The dialog closes smoothly with a Framer Motion animation, and the new task appears instantly in the list.

### Editing and Completing Tasks

To modify a task, the user clicks the ellipsis menu on a task card and selects “Edit.” This action opens the same form dialog, prefilled with the existing task details. After adjusting the data, clicking “Update” fires a Server Action that updates the Supabase record. For quick completion, the user may check a task’s checkbox directly in the list view, which immediately calls a Server Action to toggle the `is_completed` flag. The updated status propagates in real time thanks to Supabase subscriptions, refreshing the UI without a manual reload.

### Deleting Tasks

When the user chooses “Delete” from a task’s ellipsis menu, a confirmation dialog appears asking for confirmation. Confirming triggers a Server Action that removes the task row from the database. React Query refetches the list and the UI animates the removal of the task card, providing immediate feedback. If the deletion fails, a toast notification appears near the bottom of the screen explaining the error.

### Real-Time Sync Across Devices

If the user has the app open on multiple devices, any changes to tasks—such as creation, editing, completion, or deletion—are broadcast via Supabase’s real-time subscription feature. Other instances of the app automatically receive updates and refresh the task list in place, ensuring the user sees the same state everywhere.

### AI-Powered Task Suggestions (Optional Advanced Feature)

Users with the AI suggestions feature enabled can click “Smart Suggestions” in the header toolbar. This navigates to `/dashboard/suggestions`, where a form invites the user to describe their project or workflow. Submitting the form calls the OpenAI API through a Next.js Server Action. The AI responds with a list of suggested tasks, which the user can review and import individually or all at once into their task list. Selecting import invokes the task creation flow for each suggestion.

### Subscription and Payment Flow

Clicking “Subscription” in the sidebar navigates to `/subscription`, where the user sees their current plan status and available upgrades. If the user is on the free plan, they see a “Go Pro” button. Clicking it opens a Stripe Checkout session in a new browser tab. After completing payment, Stripe sends a webhook to the app API route, which uses the `supabaseAdmin` client to update the user’s subscription status in the database. The user is redirected back to the subscription page, now showing “Pro Member” with the next billing date. Pro users gain access to advanced features like unlimited tasks, team collaboration boards, and detailed analytics in the “Analytics” section of the sidebar.

## Settings and Account Management

Users access account settings by clicking their avatar in the header and choosing “Profile.” This takes them to `/settings/profile`, where they can update their display name, email addresses, and avatar image via Clerk’s profile management UI. Below that, a tab labeled “Notifications” allows users to toggle email reminders for upcoming due dates. A separate “Billing” tab in `/settings/billing` displays payment methods and invoices. Users can update their card on file or download past receipts. After making changes in any settings area, a “Save Changes” button commits updates through appropriate Clerk or Stripe API calls. A link in the header then returns the user to the dashboard.

## Error States and Alternate Paths

If a user enters invalid credentials during sign-in, Clerk displays an error message in the form indicating the issue. During task operations, if the network connection fails or if a Server Action returns an error, a toast notification alerts the user with a friendly explanation and a “Retry” option. Attempts to access protected routes without signing in redirect to the landing page with a prompt to log in. When a free user tries to access a Pro feature, the app intercepts the navigation and shows a modal explaining that the feature requires an upgrade, with a button to visit the Subscription page. If a password reset link expires, the user sees an expired link message and can request a new reset email.

## Conclusion and Overall App Journey

From the moment a user first lands on the site to their daily interaction with tasks, the app provides a clear, step-by-step journey. Account creation through Clerk leads directly into a task-focused dashboard where users can add, edit, complete, and delete tasks with real-time synchronization across devices. Advanced users may tap into AI suggestions or subscribe via Stripe to unlock premium features. Settings and billing pages let users manage personal details and payment methods, while error states are handled with informative messages and retry options. This seamless flow ensures that users spend less time on setup and more time organizing their work.