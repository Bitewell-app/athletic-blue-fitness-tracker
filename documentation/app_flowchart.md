flowchart TD
    A[User Access] --> B[Sign In or Sign Up]
    B --> C[Authentication Service]
    C --> D{Authenticated Success}
    D -->|Yes| E[Dashboard]
    D -->|No| B
    E --> F[View Weekly Summary]
    E --> G[Log New Activity]
    G --> H[Activity Logging Form]
    H --> I[Submit Activity Form]
    I --> J[Save to Database]
    J --> E
