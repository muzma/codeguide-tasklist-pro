flowchart TD
    A[Start] --> B[Open App]
    B --> C{User signed in?}
    C -- Yes --> D[Load Dashboard]
    C -- No --> E[Show Sign In Sign Up]
    E --> F[Authenticate via Clerk]
    F --> X[Check Subscription Status]
    X --> D
    D --> G[Fetch Tasks from Supabase]
    G --> H[Display Task List]
    H --> I{User Action?}
    I -- Add Task --> J[Open Create Task Dialog]
    J --> K[Submit Task]
    K --> L[Server Action Create Task]
    L --> M[Insert into Supabase]
    M --> N[Revalidate Tasks Path]
    N --> G
    I -- Edit Task --> O[Open Edit Task Dialog]
    O --> P[Submit Edit]
    P --> Q[Server Action Update Task]
    Q --> M
    I -- Delete Task --> R[Confirm Delete]
    R --> S[Server Action Delete Task]
    S --> M
    I -- Upgrade Plan --> T[Go to Stripe Checkout]
    T --> U[Process Payment]
    U --> V[Stripe Webhook]
    V --> W[Update Subscription Status]
    W --> D