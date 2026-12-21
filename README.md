# ITIHAAS
### Interactive Technology for Indian Heritage Archive and Exploration System

**A digital platform for discovering, exploring and preserving India's cultural and architectural heritage.**

---

## 1. Overview

ITIHAAS is a digital heritage exploration platform developed to bring information about India's historical monuments, architectural landmarks and culturally significant destinations into a unified and accessible environment.

The platform enables users to explore heritage sites across Indian states and union territories, access organised historical information, discover architectural landmarks and save places of personal interest.

By combining modern web technologies with structured heritage data, ITIHAAS aims to make India's cultural heritage more discoverable, engaging and accessible.

---

## 2. Core Features

| Feature | Description |
|---|---|
| State-wise Exploration | Browse heritage sites organised by Indian states and union territories. |
| Heritage Archive | Access structured information about monuments and historical landmarks. |
| Monument Profiles | Explore descriptions, historical backgrounds, locations and architectural information. |
| Search and Discovery | Find heritage destinations through the platform's discovery interface. |
| Favourites | Save monuments and revisit places of interest. |
| Personalised Recommendations | Discover relevant heritage destinations based on user interactions and saved interests. |
| Visual Exploration | Access images and visual information associated with heritage sites. |
| AI-assisted Heritage Discovery | Explore the integration of Retrieval-Augmented Generation (RAG) for contextual heritage information retrieval. |

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, TypeScript |
| Styling | Tailwind CSS |
| Backend and Database | Supabase |
| Version Control | Git, GitHub |
| API Development | FastAPI (planned) |
| AI and Information Retrieval | RAG, Vector Search (planned) |
| 3D Visualisation | Three.js (planned) |

*Technologies marked as planned represent proposed extensions and should not be interpreted as fully implemented components.*

---

## 4. System Architecture

ITIHAAS follows a component-based web application structure.

The application separates its user interface, shared heritage data, supporting utilities and backend integrations to maintain modularity and simplify future development.

### Main Application Components

- **Presentation Layer:** Provides the user interface, navigation and heritage exploration experience.
- **Application Layer:** Handles page routing, search, discovery and user interactions.
- **Heritage Data Layer:** Maintains monument information and supporting data structures.
- **Backend Integration:** Supports database and service integrations through Supabase.
- **AI Extension Layer:** Provides scope for future AI-powered heritage retrieval and assistance.

---

## 5. Repository Structure

```text
ITIHAAS/
│
├── app/                  # Application pages and routing
├── components/           # Reusable UI components
├── lib/                  # Shared utilities and heritage data
├── public/               # Static assets and resources
│
├── package.json          # Dependencies and project scripts
├── next.config.ts        # Next.js configuration
├── tsconfig.json         # TypeScript configuration
└── README.md             # Project documentation
```

---

## 6. Installation and Setup

### Prerequisites

Ensure that the following tools are installed:

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/ishithaaa/ITIHAAS---India.git
```

### Step 2: Navigate to the Project Directory

```bash
cd ITIHAAS---India
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env.local` file in the project root if required.

Add the necessary environment variables based on the integrations configured in the project.

**Important:** Do not expose or commit private API keys, credentials or environment files.

### Step 5: Start the Development Server

```bash
npm run dev
```

### Step 6: Access the Application

Open the following address in your browser:

`http://localhost:3000`

---

## 7. Project Objectives

- Digitally organise and preserve information about India's heritage sites.
- Improve access to historical and architectural information.
- Encourage exploration of culturally significant destinations.
- Provide a structured and user-friendly heritage discovery experience.
- Explore the application of AI and modern visualisation technologies in cultural heritage preservation.

---

## 8. Future Scope

The platform provides opportunities for further development in the following areas:

- Integration of a RAG-based heritage assistant.
- Improved personalised recommendations.
- Expanded 3D monument visualisation experiences.
- Enrichment of the heritage archive through verified historical sources.
- Enhanced accessibility and interactive exploration features.

---

## 9. Development and Version Control

ITIHAAS is developed as an academic software engineering project.

Git and GitHub are used for source-code management, version control and collaborative development.

The project follows a modular development approach to support maintainability, scalability and future feature enhancements.

---

**ITIHAAS — Preserving the Past, Exploring the Future.**