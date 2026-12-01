# Duality

Duality is a React + Vite app for collecting bucket-list dreams and discovering matches with another person.

## Run locally

```powershell
cd frontend
npm ci
npm run dev
```

## GitHub Pages

The `Deploy Duality to GitHub Pages` workflow builds the app from `frontend/` and deploys it whenever a commit is pushed to `main`. After the first push, check **Settings → Pages** and select **GitHub Actions** as the build and deployment source if it is not selected automatically.

The app is a browser-local demo: accounts, profiles, dreams, and rooms stay in that browser and do not sync between devices. Do not enter real passwords or sensitive information. A Pages site is public even when its source repository is private; private-repository Pages also requires an eligible GitHub plan.

