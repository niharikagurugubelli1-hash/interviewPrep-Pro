# Backend Startup and Troubleshooting Guide

## ✅ Quick Status

**Backend Server**: ✅ **RUNNING** on port 5000  
**MongoDB**: ⚠️ **CONNECTION ISSUE** (network/DNS related)  
**API**: ✅ **WORKING** (demo mode, no database)

---

## 🚀 Starting the Backend

### Option 1: From Project Root (Recommended)
```bash
npm start
```

### Option 2: Development Mode with Auto-Reload
```bash
npm run dev
```
*Requires nodemon installed*

### Option 3: From Backend Folder
```bash
cd backend
npm start
```

---

## 📊 Checking Status

### Check Backend Server Status
```bash
npm run status
```
Shows if the API is running, version, environment, and database connection status.

### Check MongoDB Connection
```bash
npm run diagnose
```
Runs detailed diagnostics on MongoDB connectivity, DNS resolution, and network issues.

---

## 🌐 Available Endpoints

All endpoints are accessible at `http://localhost:5000/api`

### Health Check
```
GET http://localhost:5000/api/health
```
Returns: Server status, version, environment, database status, uptime, and more

### Database Status
```
GET http://localhost:5000/api/db-status
```
Returns: Detailed MongoDB connection information

### API Root
```
GET http://localhost:5000
```
Returns: Welcome message and API documentation links

---

## 🔧 Troubleshooting

### Backend Not Starting

**Error**: `Port 5000 already in use`
```bash
# Kill the process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or use a different port
PORT=3001 npm start
```

**Error**: `ENOENT: cannot find module 'express'`
```bash
# Install dependencies
cd backend
npm install
```

### MongoDB Connection Issues

**Error**: `querySrv ECONNREFUSED`
```
This is a DNS/network connectivity issue. See MONGODB_TROUBLESHOOTING.md
```

**Error**: `MongoAuthenticationError`
```
Check MONGO_URI credentials in .env file
Verify MongoDB Atlas database access settings
```

---

## 📁 Project Structure

```
InterviewPrep-Pro/
├── .env                          # Environment variables (CREATED)
├── package.json                  # Root scripts
├── MONGODB_TROUBLESHOOTING.md   # MongoDB guide (CREATED)
├── backend/
│   ├── .env                     # Backend environment
│   ├── server.js                # Main server file (ENHANCED)
│   ├── package.json             # Backend dependencies
│   ├── config/
│   │   └── db.js                # MongoDB connection (ENHANCED)
│   ├── utils/
│   │   ├── dbDiagnostic.js      # Diagnostic tool (CREATED)
│   │   └── statusChecker.js     # Status checker (CREATED)
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   └── middleware/
└── frontend/
    ├── index.html
    ├── js/
    ├── css/
    └── assets/
```

---

## 📝 What's Been Added/Enhanced

### ✨ Improvements Made

1. **Root .env file** - Fixed MongoDB connection lookup from root directory
2. **Enhanced db.js** - Better error messages, connection retry logic, event listeners
3. **Enhanced server.js** - Improved health check with database status
4. **Diagnostic Tool** - `npm run diagnose` - Test MongoDB connectivity
5. **Status Checker** - `npm run status` - Quick backend health check
6. **Troubleshooting Guide** - Detailed MongoDB connection guide
7. **Added Scripts** - Easy commands to start, check status, and diagnose

### ✅ Structure Preserved

- ✅ All existing routes, controllers, and models remain unchanged
- ✅ No files were deleted or removed
- ✅ All existing structure intact
- ✅ Only added new diagnostic and helper files
- ✅ Only enhanced error handling and messaging

---

## 🎯 Quick Test

To verify everything is working:

```bash
# Terminal 1: Start backend
npm start

# Terminal 2: Check status (in different terminal)
npm run status

# Or test with curl
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "🚀 InterviewPrep Pro API is running",
  "version": "1.0.0",
  "environment": "development",
  "database": {
    "status": "Disconnected",
    "connected": false
  },
  "uptime": 5.234
}
```

---

## 📚 Documentation Files

- **[MONGODB_TROUBLESHOOTING.md](./MONGODB_TROUBLESHOOTING.md)** - Complete MongoDB connection guide
- **backend/utils/dbDiagnostic.js** - Diagnostic tool source code
- **backend/utils/statusChecker.js** - Status checker source code

---

## 🔄 Next Steps

1. ✅ Backend is running and accessible
2. ⚠️ Fix MongoDB connection (see MONGODB_TROUBLESHOOTING.md)
3. Test API endpoints with frontend
4. Verify authentication flows
5. Test database operations once MongoDB connects

---

## 💡 Quick Tips

- The backend works in **demo mode** even without MongoDB
- Use `npm run diagnose` to troubleshoot MongoDB
- Use `npm run status` for quick health check
- Check logs for detailed error information
- All API routes are accessible at `http://localhost:5000/api`

---

## 📞 Common Commands Reference

```bash
# Start backend
npm start

# Start with auto-reload (dev mode)
npm run dev

# Check backend health
npm run status

# Diagnose MongoDB
npm run diagnose

# Install backend dependencies
npm install-backend

# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

---

**Backend Status**: ✅ Running  
**Last Updated**: 2024  
**Version**: 1.0.0
