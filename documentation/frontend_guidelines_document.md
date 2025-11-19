# Frontend Guideline Document for `athletic-blue-fitness-tracker`

This guideline document explains how the frontend of the `athletic-blue-fitness-tracker` is built, styled, organized, and tested. It is written in everyday language so that any team member—regardless of technical background—can understand and follow it.

## 1. Frontend Architecture

### Frameworks and Libraries
- **Next.js 15 (App Router)**: Our core framework. It uses file-based routing and supports server-side rendering (SSR) and server components for fast, SEO-friendly pages.
- **React & TypeScript**: Components are written in TypeScript for clear, type-checked code. React powers the UI with a mix of server and client components.
- **Tailwind CSS v4**: A utility-first CSS framework that lets us style components quickly with predefined classes.
- **shadcn/ui**: A set of accessible, unopinionated React UI components (buttons, cards, dialogs) that we can easily customize.
- **next-themes**: Manages light and dark mode switching.

### How the Architecture Supports Scalability, Maintainability, and Performance
- **Scalability**: The `app/` folder groups pages, layouts, and API routes in a logical hierarchy. Adding new features means creating new folders or files without changing existing code.
- **Maintainability**: TypeScript ensures data shapes (like user info or activity logs) stay consistent from the database to the UI. Components in the `components/` folder are reusable, reducing duplication.
- **Performance**: Server components handle data fetching on the server, reducing bundle size on the client. Next.js code splitting and Turbopack (for development) speed up both load times and build times.

## 2. Design Principles

### Key Principles
1. **Usability**: Interfaces should be simple and intuitive. Buttons, forms, and navigation elements have clear labels and feedback.
2. **Accessibility**: We follow WCAG guidelines. All interactive elements are keyboard-accessible and include `aria-*` attributes. Color contrasts meet accessibility standards.
3. **Responsiveness**: Layouts adapt to mobile, tablet, and desktop screens using Tailwind’s responsive utilities.
4. **Consistency**: We use shared UI components (`shadcn/ui`) and a defined color palette so every page feels part of the same app.

### Applying Principles in UI Design
- Forms highlight errors in red and guide users to fix them.
- Navigation uses clear labels and focus outlines so users know where they are.
- Charts and tables resize or reflow on smaller screens without losing readability.

## 3. Styling and Theming

### Styling Approach
- **Utility-First with Tailwind CSS**: We avoid writing custom CSS where possible. Instead, we compose utility classes (e.g., `px-4`, `bg-blue-500`, `rounded-md`) directly in the markup.
- **No Preprocessor**: Tailwind handles all our styling needs without SASS or LESS.

### Theming
- **Light & Dark Mode**: Managed by `next-themes`. We define two sets of color variables in `tailwind.config.ts` and toggle them at runtime.

### Visual Style
- **Style:** Modern flat design with subtle shadows and clean edges.
- **Color Palette:**
  - Primary Blue: #1E40AF (blue-800)
  - Accent Blue: #3B82F6 (blue-500)
  - Light Blue: #60A5FA (blue-400)
  - Background Light: #F9FAFB (gray-50)
  - Background Dark: #111827 (gray-900)
  - Text Dark: #1F2937 (gray-800)
  - Text Light: #E5E7EB (gray-200)
  - Success: #10B981 (green-500)
  - Warning: #F59E0B (yellow-500)
  - Error: #EF4444 (red-500)
- **Font:** `Inter`, sans-serif. It’s clean, legible, and free to use.

## 4. Component Structure

### Folder Organization
- **app/**: Next.js App Router files (pages, layouts, API routes).
- **components/**: Reusable React components.
  - **components/ui/**: shadcn/ui building blocks (Button, Card, Input, Dialog).
  - **components/chart-area-interactive.tsx**: Interactive chart for weekly summaries.
  - **components/data-table.tsx**: Table to list logged activities.

### Reusability and Organization
- **Atomic Approach**: Small, single-purpose components (atoms) are composed into larger ones (molecules). For example, an `ActivityCard` might combine a `Card` (from `ui`) with a custom chart.
- **Naming Conventions**: File and folder names match component names for easy discovery (e.g., `Button.tsx` exports `Button`).
- **Server vs. Client Components**: Data-fetching components are server components by default. Interactive elements (forms, theme toggles) are client components with the `