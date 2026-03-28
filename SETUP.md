# Safe Zones - Quick Setup

## What You Downloaded

All the files for your Safe Zones app are here. This is a complete, ready-to-run React app.

## Setup (2 minutes)

### 1. Create a folder on your computer

```bash
# Choose where you want the project
mkdir safe-zones-app
cd safe-zones-app
```

### 2. Copy all downloaded files into that folder

You should have:
- SafeZones.jsx
- SafeZones.css
- App.jsx
- index.html
- main.jsx
- index.css
- vite.config.js
- package.json
- .gitignore
- LAUNCH_TODAY.md

All in the same folder.

### 3. Install dependencies

```bash
npm install
```

This downloads React, Vite, and other required packages. Takes ~2 minutes.

### 4. Run locally

```bash
npm run dev
```

Opens http://localhost:3000 automatically in your browser.

### 5. Test the app

- **Tab 1 (My Streak):** Type "Test Road" and click "I Drove Safely Today"
- **Tab 2 (Report):** Type a location and select a violation type
- **Tab 3 (Leaderboard):** See rankings appear

## Next: Deploy to Web (30 minutes)

Once you confirm it works locally:

1. **Create GitHub account** (github.com)
2. **Create a new repository:**
   ```bash
   git init
   git add .
   git commit -m "Safe Zones MVP"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/safe-zones
   git push -u origin main
   ```

3. **Deploy to Vercel** (vercel.com):
   - Sign up with GitHub
   - New Project → Select `safe-zones` repo
   - Click Deploy
   - Get live URL in 60 seconds

4. **Share URL on Reddit:**
   - r/IndianDriving
   - r/RoadSafety
   - Title: "Built Safe Zones - a road safety tracker for India"

## Troubleshooting

**"npm: command not found"**
- Install Node.js from nodejs.org first

**"Port 3000 already in use"**
```bash
npm run dev -- --port 3001
```

**"Can't connect to localhost:3000"**
- Try http://127.0.0.1:3000 instead

**"GPS not working?"**
- Browser must ask for permission
- Check URL bar for permission prompt
- Or type location manually

## File Explanations

| File | Purpose |
|------|---------|
| SafeZones.jsx | Main app component (all logic) |
| SafeZones.css | Styling |
| App.jsx | App wrapper |
| index.html | HTML entry point |
| main.jsx | React initialization |
| vite.config.js | Build configuration |
| package.json | Dependencies |

## Data Storage

Currently uses browser localStorage (no database needed). Data persists locally on each user's device.

**Week 2:** Migrate to Supabase for cloud storage (see SUPABASE_MIGRATION.md if you get 50+ users).

## Need Help?

Check LAUNCH_TODAY.md for full deployment guide.

---

**You're ready. Start with `npm install` now.**
