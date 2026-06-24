# MongoDB Connection Troubleshooting Guide

## Current Status
✅ **Backend Server**: Running on port 5000  
❌ **MongoDB Connection**: Failed due to DNS resolution issue  
⚠️ **Status**: Server running in demo mode (without database)

---

## Issue: DNS Resolution Failed

### What This Means
The system cannot resolve the MongoDB Atlas hostname (`interviewpreppro.vumhu3f.mongodb.net`) to an IP address. This is typically a **network connectivity issue**.

### Common Causes

1. **Network/Internet Connectivity Issue**
   - No internet connection
   - Firewall blocking DNS requests
   - Proxy/VPN interference
   - WiFi connection problems

2. **System DNS Configuration**
   - DNS server not responding
   - Network adapter issues
   - System networking problems

3. **MongoDB Atlas Network Issues**
   - MongoDB Atlas cluster not accessible
   - Network whitelist misconfiguration
   - Atlas cluster paused or deleted

---

## Solutions

### Solution 1: Check Internet Connectivity
```bash
# Test your internet connection
ping google.com

# Test DNS resolution
nslookup google.com

# Test MongoDB Atlas host directly
nslookup interviewpreppro.vumhu3f.mongodb.net
```

### Solution 2: Run Diagnostic
```bash
cd backend
npm run diagnose
```

### Solution 3: Verify MongoDB Atlas Configuration
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Sign in with your account
3. Check your cluster status:
   - Click on your cluster (InterviewPrepPro)
   - Verify it's **Deployed** and **Running**
   - If paused, click **Resume**

4. Check Network Access:
   - Go to **Security** → **Network Access**
   - Verify your current IP is whitelisted
   - Or add `0.0.0.0/0` to allow all IPs (development only)

5. Check Database Credentials:
   - Go to **Security** → **Database Access**
   - Verify the username exists
   - Reset password if needed

### Solution 4: Update MONGO_URI
If you've reset your password or credentials:
```bash
# Edit .env file in root and backend folders
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
```

### Solution 5: Test Connection Manually
```bash
# Using MongoDB Atlas connection test tool
# Copy connection string from MongoDB Atlas → Connect → Node.js
# Paste in terminal to test
```

---

## Alternative: Use Local MongoDB

If you want to use MongoDB locally instead of Atlas:

1. **Install MongoDB Community Edition**
   - [Download MongoDB](https://www.mongodb.com/try/download/community)

2. **Update .env**
   ```
   MONGO_URI=mongodb://localhost:27017/interviewprep_pro
   ```

3. **Start MongoDB**
   ```bash
   mongod
   ```

4. **Restart backend**
   ```bash
   npm start
   ```

---

## Check Backend Status

Even without MongoDB, the backend API is functional:

```bash
# Check if server is running
curl http://localhost:5000/api/health

# Expected response:
{
  "success": true,
  "message": "🚀 InterviewPrep Pro API is running",
  "version": "1.0.0",
  "environment": "development",
  "timestamp": "2024-...",
  "database": {
    "status": "Disconnected",
    "connected": false,
    "host": "Not Connected",
    "database": "N/A"
  },
  "uptime": 15.234,
  "server": {
    "port": 5000,
    "nodeVersion": "v..."
  }
}
```

---

## API Status Endpoints

- **Health Check**: `GET /api/health` - Server and database status
- **Database Status**: `GET /api/db-status` - Detailed database connection status
- **Root**: `GET /` - API welcome message

---

## Logs to Check

Look for these messages in the console:

✅ **Good Signs**:
- `✅ Server running on port 5000`
- `✅ Ready to accept connections!`

⚠️ **Issues to Fix**:
- `❌ MongoDB Connection Failed!`
- `querySrv ECONNREFUSED`
- `DNS resolution failed`

---

## Next Steps

1. **Check your internet connection** first
2. **Run the diagnostic tool**: `npm run diagnose` (in backend folder)
3. **Verify MongoDB Atlas configuration**
4. **Check firewall/proxy settings**
5. **Contact MongoDB support** if the issue persists

---

## Demo Mode

The server runs in **demo mode** when MongoDB is not connected. You can:
- ✅ Use all API endpoints (they return mock data)
- ✅ Test authentication endpoints
- ✅ Test health checks
- ❌ Cannot store/retrieve data from database

This is useful for front-end testing while waiting for database connectivity.

---

## Important Notes

- ⚠️ The backend IS running - no action needed there
- 🌐 Connection issue is network-related, not code-related
- 💾 All database code is properly configured
- 🔄 Server will auto-retry MongoDB connection
- ✅ All endpoints are accessible even without MongoDB

---

**Last Updated**: 2024  
**Backend Version**: 1.0.0
