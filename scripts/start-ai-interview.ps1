# Run from the project root in PowerShell
Copy-Item .env.example .env -ErrorAction SilentlyContinue
npm run install:all
npm run dev
