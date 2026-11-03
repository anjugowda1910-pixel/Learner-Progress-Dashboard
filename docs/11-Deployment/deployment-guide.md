# Deployment Guide

## What is Deployment?

**Deployment** is the process of taking your locally-running application and making it accessible on the internet for anyone to use. Instead of `localhost:5000`, your API lives at `https://api.your-app.com`.

---

## Our Development vs. Production Architecture

| | Development | Production |
|---|---|---|
| Backend runs on | `localhost:5000` | Cloud server (Railway, Render, Heroku) |
| Frontend runs on | `localhost:5173` (Vite dev server) | Static file hosting (Vercel, Netlify) |
| API proxy | Vite `vite.config.js` proxy | Real domain / environment variable |
| MongoDB | Local `mongod.exe` | MongoDB Atlas (cloud) |
| Secrets | `server/.env` file | Platform environment variables |

---

## Step 1: Prepare the Backend for Production

### Update `server/server.js` for production:
```js
// Serve static React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}
```

### Update CORS for production:
```js
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
```

### Add `engines` field to `server/package.json`:
```json
{
  "engines": {
    "node": ">=18.0.0"
  }
}
```

---

## Step 2: Prepare the Frontend for Production

### Update API base URL for production (`client/src/services/api.js`):
```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});
```

### Create `client/.env.production`:
```env
VITE_API_URL=https://your-backend-url.railway.app/api
```

### Build the React app:
```bash
cd client && npm run build
# Creates client/dist/ — static files ready for hosting
```

---

## Step 3: Deploy MongoDB to Atlas (Cloud)

1. Create free account at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free M0 cluster (512MB free tier)
3. Create a database user with password
4. Whitelist all IPs (`0.0.0.0/0`) for simplicity
5. Copy the connection string:
   ```
   mongodb+srv://username:password@cluster0.abcde.mongodb.net/lingotran_dashboard
   ```
6. Set this as `MONGO_URI` in your backend deployment environment

---

## Step 4: Deploy Backend to Railway

Railway is a simple platform that deploys Node.js apps from GitHub:

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub repo
2. Select your repository → Railway detects Node.js automatically
3. Add environment variables in Railway dashboard:
   ```
   MONGO_URI=mongodb+srv://...
   JWT_SECRET=your-strong-secret-here
   JWT_EXPIRE=7d
   PORT=5000
   NODE_ENV=production
   CLIENT_URL=https://your-app.vercel.app
   ```
4. Railway assigns a URL like `https://lingotran-dashboard.railway.app`
5. Run seed script once via Railway's terminal:
   ```bash
   npm run seed
   ```

---

## Step 5: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set framework: **Vite**
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable:
   ```
   VITE_API_URL=https://lingotran-dashboard.railway.app/api
   ```
6. Deploy → Vercel assigns a URL like `https://lingotran-dashboard.vercel.app`

---

## Step 6: Update Backend CORS

Update Railway environment:
```
CLIENT_URL=https://lingotran-dashboard.vercel.app
```

---

## Production Checklist

| Item | Status |
|---|---|
| `NODE_ENV=production` set | ✅ |
| MongoDB Atlas connection string set | ✅ |
| Strong `JWT_SECRET` (not the dev one) | ✅ |
| CORS restricted to frontend domain | ✅ |
| Database seeded on production | ✅ |
| HTTPS on both frontend and backend | ✅ (Vercel + Railway provide this) |
| No `.env` files in Git | ✅ |

---

## Environment Variables — Never Hardcode

```js
// ❌ Never do this in code committed to Git
const MONGO_URI = 'mongodb+srv://admin:MyPassword123@cluster...';

// ✅ Always use environment variables
const MONGO_URI = process.env.MONGO_URI;
```

Each environment (development, staging, production) has different values for the same variable names. Platforms like Railway store these securely and inject them at runtime.

---

## For This Internship Project

Deploying is optional but impressive. For the internship demo:
- Run locally (localhost) for the mentor presentation
- If deploying: use the free tiers of Railway + Vercel + MongoDB Atlas
- Document the live URL in your GitHub README

Deployment demonstrates understanding of the full software delivery lifecycle, not just code writing.

