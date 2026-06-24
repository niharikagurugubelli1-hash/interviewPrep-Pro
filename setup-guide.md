# 🛠️ InterviewPrep Pro – Complete Setup Guide

This guide walks you through setting up and running the project from scratch in **VS Code** on your local machine.

---

## ✅ Prerequisites

Install these before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18 or higher | https://nodejs.org |
| npm | v9+ (comes with Node) | — |
| MongoDB Community | v6+ | https://mongodb.com/try/download/community |
| VS Code | Latest | https://code.visualstudio.com |
| Git | Latest | https://git-scm.com |

### Recommended VS Code Extensions
- **Live Server** (Ritwick Dey) — to serve frontend files
- **REST Client** — to test API endpoints
- **MongoDB for VS Code** — to view database
- **Prettier** — code formatting
- **ESLint** — code linting

---

## 📁 Step 1 — Open Project in VS Code

```bash
# Navigate to your project folder
cd InterviewPrep-Pro

# Open in VS Code
code .
```

---

## 📦 Step 2 — Install Backend Dependencies

Open the **VS Code Terminal** (`Ctrl + \`` or View → Terminal):

```bash
cd backend
npm install
```

This installs:
- express, mongoose, bcryptjs, jsonwebtoken
- cors, helmet, morgan, express-rate-limit
- multer, nodemailer, axios
- @google/generative-ai
- nodemon (dev dependency)

---

## 🍃 Step 3 — Set Up MongoDB

### Option A: Local MongoDB (Recommended for Development)

1. Install MongoDB Community Server from https://mongodb.com/try/download/community
2. Start MongoDB service:

```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

3. Verify it's running:
```bash
mongosh
# You should see the MongoDB shell
exit
```

Your connection string will be:
```
mongodb://localhost:27017/interviewprep_pro
```

### Option B: MongoDB Atlas (Free Cloud — Recommended for Production)

1. Go to https://cloud.mongodb.com
2. Create a **free account**
3. Create a new **Cluster** (free M0 tier)
4. Click **Connect** → **Connect your application**
5. Copy the connection string:
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/interviewprep_pro
   ```
6. In Atlas → **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`)

---

## 🔑 Step 4 — Get Gemini API Key (Free)

1. Go to https://ai.google.dev
2. Click **Get API Key**
3. Sign in with Google
4. Click **Create API Key**
5. Copy the key (starts with `AIzaSy...`)

> **Note:** The app works without a Gemini key using the built-in fallback question bank. You will still get scores and feedback based on rule-based evaluation.

---

## ⚙️ Step 5 — Configure Environment Variables

Open `backend/.env` and fill in your values:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB — choose one of the options below
# Local:
MONGO_URI=mongodb://localhost:27017/interviewprep_pro
# Atlas:
# MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/interviewprep_pro

# JWT Secret — change this to any long random string
JWT_SECRET=InterviewPrepPro_SuperSecret_2024_ChangeMeNow!
JWT_EXPIRE=7d

# Gemini AI API Key
GEMINI_API_KEY=AIzaSy_paste_your_key_here

# Frontend URL (for CORS whitelist)
FRONTEND_URL=http://localhost:5500

# Optional: Email settings
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

---

## ▶️ Step 6 — Start the Backend Server

```bash
# Make sure you're in the backend folder
cd backend

# Development mode (auto-restarts on changes)
npm run dev

# OR production mode
npm start
```

**Expected output:**
```
✅ MongoDB Connected: localhost
🚀 InterviewPrep Pro Server running on port 5000
📍 Environment: development
🌐 API Base: http://localhost:5000/api
❤️  Health: http://localhost:5000/api/health
```

**Test the API:**  
Open browser and go to: `http://localhost:5000/api/health`  
You should see:
```json
{
  "success": true,
  "message": "🚀 InterviewPrep Pro API is running",
  "version": "1.0.0"
}
```

---

## 🌐 Step 7 — Start the Frontend

### Using VS Code Live Server (Easiest)

1. In VS Code, open `frontend/index.html`
2. Right-click anywhere in the file → **Open with Live Server**
3. Your browser opens at `http://localhost:5500`

### Using Python HTTP Server

```bash
cd frontend
python -m http.server 5500
# then open http://localhost:5500
```

### Using Node http-server

```bash
npm install -g http-server
cd frontend
http-server -p 5500
```

---

## 🔗 Step 8 — Verify Frontend-Backend Connection

Open `frontend/js/api.js` and confirm:

```javascript
const API_BASE = 'http://localhost:5000/api';
```

This should match your backend `PORT` in `.env`.

---

## 👤 Step 9 — Create Your First Account

1. Open `http://localhost:5500`
2. Click **Get Started Free**
3. Fill in the registration form
4. You'll be redirected to the Dashboard

**Or use the Demo Account:**
1. Go to `http://localhost:5500/login.html`
2. Click **Use Demo Account**
3. It auto-registers and logs in

---

## 🧪 Step 10 — Test an Interview

1. From Dashboard → Click **Start Interview**
2. Select: **Technical** → **Web Developer** → **Easy** → **3 Questions**
3. Click **Start Interview**
4. Wait for AI to generate questions (2–5 seconds)
5. Type an answer → **Submit Answer**
6. View AI feedback below the answer
7. Complete all questions → **Finish Interview**
8. View your Result page

---

## 🐛 Troubleshooting

### ❌ "MongoDB Connection Failed"
```
# Check if MongoDB is running
# Windows:
sc query MongoDB
# Start if not running:
net start MongoDB

# Linux/Mac:
sudo systemctl status mongod
sudo systemctl start mongod
```

### ❌ "Cannot POST /api/auth/login" (404)
- Make sure backend is running on port 5000
- Check `API_BASE` in `frontend/js/api.js`
- Verify CORS: `FRONTEND_URL=http://localhost:5500` in `.env`

### ❌ "Token is invalid" after login
- Clear browser localStorage: `localStorage.clear()` in console
- Restart backend and try again

### ❌ AI not generating questions
- Check your `GEMINI_API_KEY` in `.env`
- Test key at https://ai.google.dev/gemini-api/docs
- App falls back to built-in questions automatically if key is missing/invalid

### ❌ Voice interview not working
- Use **Google Chrome** or **Microsoft Edge**
- Allow microphone permission when prompted
- Check browser console for errors

### ❌ CORS Error in browser console
```
# Add your frontend URL to backend .env:
FRONTEND_URL=http://localhost:5500
# Restart the backend server
```

### ❌ "npm: command not found"
- Install Node.js from https://nodejs.org
- Restart your terminal after installation

---

## 📊 Database Verification

Check that data is being saved correctly using **MongoDB Compass** (GUI):

1. Download from https://mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Open database `interviewprep_pro`
4. Check collections: `users`, `interviews`, `results`

---

## 🚀 Production Deployment

### Backend → Render.com (Free Tier)

1. Push your code to **GitHub**
2. Go to https://render.com → **New Web Service**
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. **Environment Variables** → Add all your `.env` values
6. Click **Deploy**

### Frontend → Vercel (Free Tier)

```bash
npm install -g vercel
cd frontend
vercel
# Follow the prompts
# Set project root to: ./frontend
```

Or drag-drop the `frontend` folder at https://vercel.com/new

**Important:** After deployment, update `API_BASE` in `frontend/js/api.js`:
```javascript
const API_BASE = 'https://your-backend.onrender.com/api';
```

### Database → MongoDB Atlas
- Follow Step 3 Option B above
- Copy Atlas connection string to Render's environment variables

---

## 📁 Project File Reference

| File | Purpose |
|------|---------|
| `backend/server.js` | Main Express server, middleware setup |
| `backend/config/db.js` | MongoDB connection |
| `backend/models/User.js` | User data schema |
| `backend/models/Interview.js` | Interview & Q&A schema |
| `backend/controllers/authController.js` | Register, login, profile |
| `backend/controllers/interviewController.js` | Start, answer, complete |
| `backend/utils/feedbackEngine.js` | Gemini AI integration |
| `backend/utils/scoreCalculator.js` | Score & grade logic |
| `frontend/js/api.js` | API calls, Auth helpers, UI utilities |
| `frontend/js/auth.js` | Login/Register form logic |
| `frontend/js/dashboard.js` | Dashboard stats & charts |
| `frontend/js/interview.js` | Interview room, voice, timer |
| `frontend/js/history.js` | History table, filters, pagination |
| `frontend/js/result.js` | Results, radar chart, report download |
| `frontend/js/profile.js` | Profile edit, skills, password change |
| `frontend/css/style.css` | CSS variables, global styles |
| `frontend/css/dashboard.css` | Sidebar, topbar, layout |
| `frontend/css/interview.css` | Interview room styles |
| `frontend/css/animations.css` | All CSS animations |

---

## 💡 Pro Tips

1. **Keep both terminals open** — one for backend, one for frontend
2. **Use nodemon** (`npm run dev`) so backend restarts automatically on file changes
3. **Browser DevTools** → Network tab to debug API calls
4. **MongoDB Compass** is the easiest way to inspect your database
5. **Test without Gemini** first — the fallback questions work perfectly for demos
6. The **Demo Account** button on the login page is great for quick testing

---

*InterviewPrep Pro — Built for Final Year BCA Project 2024*  
*For issues, check the Troubleshooting section above.*