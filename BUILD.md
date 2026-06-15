# Compilation & Build Configuration Guide 🛠️

This document describes the compilation pipeline, bundle targets, and scripts configured for the **Carbon Footprint Tracker** codebase.

## 🏗️ The Build Pipeline

Because this is a full-stack application leveraging both a **Google Gemini API Node.js backend** and a **Vite-React Single Page Application (SPA) frontend**, building the application requires compiling two separate environments.

The custom script handles this simultaneously in `package.json` under `npm run build`.

### 1. Frontend Asset Compilation
The compiler runs:
```bash
vite build
```
- **Source**: `/src/` (TypeScript + React JSX files).
- **Target**: `/dist/` containing highly optimized static index.html, CSS, and JS chunks.
- **Styling**: Tailwind CSS classes are resolved and bundled into a minified stylesheet.

### 2. Backend Bundle Compilation
The compiler runs:
```bash
esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs
```
- **Source**: `/server.ts` (Express server utilizing ESM imports).
- **Target**: `/dist/server.cjs`.
- **How it works**:
  - Compiles the backend into a **single, bundled, self-contained file** using `esbuild`.
  - Resolves all relative import paths at build-time and outputs CommonJS (`.cjs`). This bypasses Node's runtime ES Module resolution requirements.
  - Keeps external npm modules (like `@google/genai` or `express`) unbundled and loadable via standard commonJS `require` structures (`--packages=external`).
  - Generates sourcemaps for accurate stack trace tracking in production environments.

---

## 🏎️ Available Scripts

Execute these tasks from the workspace root:

| Command | Action | Environment |
| :--- | :--- | :--- |
| `npm run dev` | Runs the full-stack server locally (via `tsx`) with hot Vite middleware proxy. | Development |
| `npm run build` | Compiles the web layout assets AND compiles the Express server. | Production Build |
| `npm run start` | Boots the bundled backend directly from `dist/server.cjs`. | Production Start |
| `npm run lint` | Runs TypeScript static validation across the source tree (`tsc --noEmit`). | Testing / CI |
| `npm run clean` | Purges generated static assets and temporary build directories. | Maintenance |

---

## 📦 Containerizing for Production (Dockerfile Example)

If deploying to GCP Cloud Run, AWS App Runner, or Kubernetes, use this multi-stage `Dockerfile`:

```dockerfile
# Stage 1: Build the workspace
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --only=production

# Copy built folder
COPY --from=builder /app/dist ./dist

EXPOSE 3000
CMD ["npm", "run", "start"]
```
