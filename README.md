# Carbon Footprint Tracker 🌿

An interactive, AI-driven carbon footprint calculator, action logger, and environmental dashboard that helps users estimate, track, and systematically reduce their climate impact.

## 🌟 Key Features

1. **Precision Carbon Calculator**:
   - Comprehensive interactive questionnaire wizard covering transport, energy usage, dietary patterns, and consumption behaviors.
   - Calculates annual carbon footprints measured in metric tons of $CO_2e$ utilizing standard global conversion metrics.

2. **Interactive Habits & Activity Log**:
   - Log climate-positive daily decisions (e.g., using public transit, switching off high-energy devices, selecting vegan options) to calculate real-time carbon offsets.
   - Calculates real-time carbon offsets in kg $CO_2$ saved.

3. **Gemini AI Eco-Coach & Chat**:
   - Real-time chat dialogue powered by Google's Gemini models using the modern `@google/genai` SDK.
   - Offers structured markdown-enriched action audits and deploys personalized habits to your tracker based on your profile inputs.

4. **Analytics & Goals section**:
   - High-fidelity visualization of emissions breakdown (Transport, Energy, Food, Consumption) using `recharts`.
   - Goal setting with responsive progress meters to track reduction pledges over time.

5. **Gamified Badges & Eco-Leaderboard**:
   - Unlock badges (e.g., *Green Warrior*, *Grid Sentry*) as you log more carbon savings.
   - Simulates a localized community leaderboard of ecological champions.

6. **Cloud Database Synchronization**:
   - Durable cloud persistence utilizing Firebase Firestore for saving tracker logs, challenges, offset pledges, and user profiles across sessions, with optional anonymous login or Google Sign-In.

---

## 🛠️ Architecture & Tech Stack

The workspace runs a **full-stack Express + Vite + React SPA architecture**:

*   **Frontend**: React (v19), Vite (v6), Tailwind CSS (v4), Motion layout transitions, and Lucide icons.
*   **Backend Server**: Node.js & Express, running lightweight proxy APIs for Gemini and serving bundle files.
*   **AI Integration**: `@google/genai` (Official modern SDK) for model querying.
*   **Database**: Firebase Firestore and Firebase Authentication.
*   **Build Engine**: TypeScript, Vite compiler (assets), and `esbuild` for producing a single production CJS server module.

---

## 📁 Directory Structure

```text
├── assets/                       # Image assets & illustrations
├── src/
│   ├── components/
│   │   ├── BadgesLeaderboard.tsx # Badges section & Simulated Eco-Leaderboard
│   │   ├── CalculatorWizard.tsx  # Dynamic multi-step carbon calculator wizard
│   │   ├── DashboardAnalytics.tsx# Data charts (by Recharts) & reduction goals
│   │   ├── GoalsSection.tsx      # Goals tracker section
│   │   └── LandingPage.tsx       # Core Welcome Hero section & summary stats
│   ├── App.tsx                   # Main layout container & view coordinator
│   ├── data.ts                   # Emission factors & static mock datasets
│   ├── firebase.ts               # Firebase client-side initializer & Auth helper
│   ├── firebaseSync.ts           # Firestore synchronization and fetching engine
│   ├── index.css                 # Global CSS stylesheet under Tailwind CSS v4
│   ├── main.tsx                  # Vite web entrypoint
│   └── types.ts                  # Shared data models & TypeScript definitions
├── server.ts                     # Full-stack Express server with Vite dev proxy
├── firebase-blueprint.json       # Structural template for Firestore collections
├── firestore.rules               # Database access rules
├── metadata.json                 # Project configuration and capabilities manifest
├── package.json                  # Scripts & NPM package declarations
└── .env.example                  # Environmental keys placeholder template
```

---

## 🚀 Running the Project Localy

### 1. Prerequisites

- **Node.js** (v18 or higher recommended)
- **NPM** (v9 or higher)

### 2. Environmental Variables

Create a `.env` file in the root directory based on the `.env.example` file:

```env
# Google Gemini API key
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Installation

Install project dependencies:

```bash
npm install
```

### 4. Running Development Mode

Launch the live dev server:

```bash
npm run dev
```

The application runs on [http://localhost:3000](http://localhost:3000) using hot Vite middleware proxy.

---

## 📦 Production Builds & Deployment

For production deployments (e.g., containerizing to Cloud Run or generic node instances), the build pipeline generates static assets and synthesizes a bundled CommonJS backend file to prevent relative path resolve errors on Node runtimes.

To package the application:

```bash
npm run build
```

This commands executes:
1. `vite build` — Compiles the frontend assets to the output folder `/dist`.
2. `esbuild server.ts --bundle ...` — Bundles the Node backend into `dist/server.cjs` for self-contained, high-performance launching.

To start the production server:

```bash
npm run start
```
