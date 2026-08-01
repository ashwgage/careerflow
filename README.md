# CareerFlow

<p align="center">
  <strong>A full-stack career, communication, and task management platform.</strong>
</p>

<p align="center">
  Built with Next.js, TypeScript, Tailwind CSS, and Firebase.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
</p>

---

## Overview

CareerFlow is a personal productivity and career-management application that brings tasks, job opportunities, professional contacts, conversations, deadlines, and follow-up actions into one centralized dashboard.

The application is designed to help users stay organized while searching for jobs, building professional relationships, managing conversations, and tracking important next steps.

CareerFlow also serves as a portfolio project demonstrating full-stack development, API integration, secure authentication, database design, testing, CI/CD, and Agile software development.

---

## Product Goal

Build a secure personal dashboard that helps users:

* Organize career-related tasks
* Track job and networking opportunities
* Manage professional contacts
* Import selected Gmail conversations
* Summarize important conversations
* Extract possible action items
* Receive follow-up recommendations
* Monitor upcoming deadlines and overdue work

---

## MVP Features

The initial two-week MVP will include the following features.

### Authentication

* Email and password registration
* Email and password sign-in
* Google sign-in
* Sign-out functionality
* Protected application routes
* User-specific data access

### Task Management

* Create tasks
* Edit tasks
* Delete tasks
* Mark tasks as complete
* Assign priorities
* Set optional due dates
* Associate tasks with contacts, opportunities, or conversations

### Kanban Workflow

Tasks will be organized using the following workflow statuses:

* Backlog
* To Do
* In Progress
* Blocked
* Done

### Contact Management

Users will be able to store:

* Name
* Email
* Organization
* Role
* Relationship status
* Last interaction date
* Next follow-up date
* Notes

### Opportunity Tracking

Users will be able to track:

* Job title
* Organization
* Opportunity source
* Source URL
* Application status
* Deadline
* Related contact
* Notes

Supported opportunity statuses:

* Saved
* Interested
* Applied
* Interviewing
* Offer
* Rejected
* Withdrawn
* Closed

### Gmail Integration

Users will be able to:

* Connect a Gmail account
* Import selected conversations
* View normalized conversation details
* Prevent duplicate imports
* Disconnect Gmail

### AI-Assisted Insights

CareerFlow will support:

* Conversation summaries
* Extracted action items
* Suggested follow-up dates
* Opportunity classification
* Recommended next actions

Users must approve all recommended tasks before they are created.

---

## Technology Stack

### Frontend

| Technology      | Purpose                             |
| --------------- | ----------------------------------- |
| Next.js         | Full-stack React framework          |
| React           | User interface development          |
| TypeScript      | Static typing and safer development |
| Tailwind CSS    | Responsive styling                  |
| React Hook Form | Form state management               |
| Zod             | Runtime validation                  |
| date-fns        | Date and deadline utilities         |

### Backend and Infrastructure

| Technology               | Purpose                             |
| ------------------------ | ----------------------------------- |
| Firebase Authentication  | User registration and sign-in       |
| Cloud Firestore          | Application database                |
| Firebase Cloud Functions | Secure backend operations           |
| Firebase Admin SDK       | Trusted server-side Firebase access |
| Firebase App Hosting     | Application deployment              |

### Integrations

| Technology  | Purpose                                    |
| ----------- | ------------------------------------------ |
| Gmail API   | Import selected conversations              |
| OAuth 2.0   | Secure third-party authorization           |
| AI Provider | Conversation summaries and recommendations |

### Testing and Delivery

| Technology              | Purpose                         |
| ----------------------- | ------------------------------- |
| Vitest                  | Unit testing                    |
| React Testing Library   | Component testing               |
| Firebase Emulator Suite | Local Firebase testing          |
| Playwright              | End-to-end testing stretch goal |
| GitHub Actions          | Continuous integration          |
| GitHub Projects         | Agile backlog management        |

---

## Architecture

```text
Browser
   |
   v
Next.js Application
   |
   |-- Firebase Authentication
   |
   |-- Cloud Firestore
   |
   |-- Firebase Cloud Functions
           |
           |-- Gmail API
           |-- AI Provider
           |-- OAuth Token Storage
           |-- Recommendation Logic
```

### Responsibility Breakdown

**Next.js**

* User interface
* Application routing
* Layouts
* Forms
* Loading states
* Error states
* Client interactions

**Firebase Authentication**

* Registration
* Sign-in
* Google authentication
* User identity

**Cloud Firestore**

* Tasks
* Contacts
* Opportunities
* Conversations
* User preferences
* Generated insights

**Firebase Cloud Functions**

* Gmail OAuth flow
* Gmail API requests
* Secure token handling
* AI requests
* Input validation
* Recommendation logic

---

## Project Structure

```text
careerflow/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── pull_request_template.md
│   └── workflows/
│
├── docs/
│   ├── architecture.md
│   ├── api-integrations.md
│   ├── data-model.md
│   ├── security.md
│   ├── testing-strategy.md
│   ├── sprint-1-review.md
│   ├── sprint-1-retrospective.md
│   ├── sprint-2-review.md
│   └── sprint-2-retrospective.md
│
├── functions/
│   └── src/
│       ├── gmail/
│       ├── insights/
│       ├── shared/
│       └── index.ts
│
├── public/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   ├── providers/
│   ├── schemas/
│   ├── services/
│   └── types/
│
├── firestore.indexes.json
├── firestore.rules
├── firebase.json
├── next.config.ts
├── package.json
├── README.md
└── tsconfig.json
```

---

## Agile Development Process

CareerFlow will be developed using two one-week Agile sprints.

The project will include:

* Product backlog
* Sprint backlog
* User stories
* Acceptance criteria
* Story-point estimates
* Daily stand-up logs
* Sprint reviews
* Sprint retrospectives
* Feature branches
* Pull requests
* Automated CI checks
* Incremental releases

### GitHub Project Workflow

```text
Product Backlog
      ↓
Sprint Backlog
      ↓
In Progress
      ↓
In Review
      ↓
Testing
      ↓
Done
```

Blocked work will be moved to a separate `Blocked` column.

---

## Sprint Plan

### Sprint 1: Core Application

**Goal:** Deliver a secure and deployed application where users can manage tasks, contacts, and opportunities.

Planned work:

* Next.js project setup
* Firebase configuration
* Authentication
* Protected routes
* Firestore security rules
* Task management
* Kanban workflow
* Contact management
* Opportunity tracking
* GitHub Actions
* Initial deployment

Target release:

```text
v0.1.0
```

### Sprint 2: Gmail and AI Insights

**Goal:** Add Gmail integration, conversation analysis, follow-up recommendations, and dashboard improvements.

Planned work:

* Gmail OAuth
* Gmail conversation imports
* Conversation normalization
* AI-assisted summaries
* Suggested action items
* User-approved task creation
* Upcoming deadlines
* Overdue actions
* Final testing
* Final documentation

Target release:

```text
v1.0.0
```

---

## Definition of Done

A user story is complete only when:

* Acceptance criteria pass
* Type checking passes
* Linting passes
* Relevant tests pass
* Loading states are handled
* Empty states are handled
* Error states are handled
* Security considerations are reviewed
* Documentation is updated
* The work is reviewed through a pull request
* Continuous integration passes
* The feature is available in the test or production environment
* No known critical defect remains

---

## Getting Started

### Prerequisites

Install the following tools:

* Node.js
* npm
* Git
* Firebase CLI

### Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/careerflow.git
cd careerflow
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

---

## Available Scripts

```bash
npm run dev
```

Starts the local development server.

```bash
npm run build
```

Creates a production build.

```bash
npm run start
```

Runs the production build locally.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run typecheck
```

Runs TypeScript type checking.

```bash
npm run test
```

Runs tests in watch mode.

```bash
npm run test:run
```

Runs the test suite once.

---

## Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Server-only secrets must not use the `NEXT_PUBLIC_` prefix.

OAuth credentials, API keys, refresh tokens, and AI-provider secrets must be stored using secure server-side environment configuration.

Do not commit `.env.local` to Git.

---

## Git Workflow

Use short-lived feature branches.

Examples:

```text
feature/TECH-01-next-foundation
feature/US-01-authentication
feature/US-03-task-creation
feature/US-09-gmail-oauth
bugfix/BUG-04-duplicate-import
docs/sprint-1-retrospective
```

### Commit Convention

```text
chore(app): initialize Next.js application
feat(auth): add Google sign-in
feat(tasks): add validated task creation
feat(kanban): group tasks by workflow status
feat(gmail): normalize imported threads
feat(insights): validate conversation summary output
test(rules): verify cross-user access is denied
fix(tasks): preserve due date during status change
docs(retro): document sprint one outcomes
```

---

## Security Principles

CareerFlow will follow these security requirements:

* Users may only access their own records
* Unauthenticated Firestore access is denied
* OAuth tokens are never stored in browser-readable documents
* Sensitive API calls run through Firebase Cloud Functions
* Inputs are validated with Zod
* Secrets are stored outside the repository
* Error messages do not expose credentials
* AI-generated output is validated before storage
* Users must approve recommended tasks
* External API access uses the narrowest practical permissions

---

## Out of Scope for the MVP

The following features are planned for later development:

* Outlook integration
* Real Canvas OAuth integration
* LinkedIn API integration
* Handshake API integration
* Automatic Gmail synchronization
* Email sending
* Automatic task creation
* Team collaboration
* Native mobile applications
* Advanced analytics
* PostgreSQL reporting
* Calendar synchronization

LinkedIn, Handshake, Canvas, and other opportunities may be entered manually during the MVP.

---

## Future Roadmap

Potential future features include:

* Outlook integration through Microsoft Graph
* Canvas assignment synchronization
* Calendar synchronization
* Automatic Gmail synchronization
* Email drafting assistance
* Advanced analytics
* PostgreSQL reporting
* Browser notifications
* End-to-end testing with Playwright
* Team collaboration
* Mobile support
* Browser extension

---

## Project Status

> CareerFlow is currently in active development.

Current milestone:

```text
Sprint 1 — Application Foundation
```

---

## License

This project is licensed under the MIT License.
