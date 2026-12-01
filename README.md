# 本丸重建計畫

A text-only Touken Ranbu fan-game prototype built with React, TypeScript, and Vite.

## Requirements

- Node.js 22 (or a compatible modern LTS release)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Save data

The prototype stores progress in the current browser's `localStorage`. Clearing browser site data will erase the save. Saves do not sync between devices yet.

## GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.
In the repository settings, open **Pages** and set **Build and deployment** to **GitHub Actions**. Push to the `main` branch to trigger deployment.
