# Backend Deployment Troubleshooting Guide

This guide helps you diagnose and fix common backend deployment issues for Money Saarthi.

## 🔍 Quick Diagnostics

### Step 1: Check if Backend is Running

Visit these URLs (replace with your backend URL):

1. **Root endpoint**: `https://your-backend-url.com/`
   - ✅ Expected: `{"status": "ok", "message": "Money Saarthi API is running"}`
   - ❌ If fails: Backend is not running or not accessible

2. **Health check**: `https://your-backend-url.com/health`
   - ✅ Expected: `{"status": "healthy", "service": "money-saarthi-api"}`
   - ❌ If fails: Health endpoint issue

3. **API health**: `https://your-backend-url.com/api/health`
   - ✅ Expected: `{"status": "healthy", "service": "money-saarthi-api"}`
   - ❌ If fails: API router not registered

### Step 2: Check Browser Console

1. Open your frontend app in browser
2. Press F12 to open Developer Tools
3. Go to "Console" tab
4. Look for errors related to:
   - CORS errors
   - Network errors (ERR_CONNECTION_REFUSED, ERR_NAME_NOT_RESOLVED)
   - 401 Unauthorized
   - 500 Internal Server Error

## 🔴 Common Issues and Solutions

### Issue 1: "Backend not responding" / "ERR_CONNECTION_REFUSED"

**Symptoms:**
- Frontend shows "Loading..." forever
- Browser console: `ERR_CONNECTION_REFUSED` or `ERR_NAME_NOT_RESOLVED`
- Health check URL doesn't load

**Possible Causes:**
1. Backend is not deployed
2. Backend crashed during startup
3. Wrong backend URL in frontend configuration

**Solutions:**

#### A. Verify Backend URL
Check your frontend configuration:

**In `frontend/.env.production`:**
```env
REACT_APP_BACKEND_URL=https://your-actual-backend-url.com
```

**In `frontend/netlify.toml`:**
```toml
[build.environment]
  REACT_APP_BACKEND_URL = "https://your-actual-backend-url.com"
```

Make sure the URL:
- ✅ Uses HTTPS (not HTTP) for production
- ✅ Has no trailing slash
- ✅ Matches your actual deployed backend URL
- ✅ Is accessible from your browser

#### B. Check Backend Deployment Status

**For Render:**
```bash
# Check deployment status
curl https://your-backend.onrender.com/health
```

**For Google Cloud Run:**
```bash
# List services
gcloud run services list --region asia-south1

# Check service status
gcloud run services describe money-saarthi-api --region asia-south1
```

#### C. Check Backend Logs

**Render**: Dashboard → Your Service → Logs

**Google Cloud Run**: 
```bash
gcloud run services logs read money-saarthi-api --region asia-south1 --limit 50
```

Look for startup errors like:
- `KeyError: 'MONGO_URL'` - Missing environment variable
- `ServerSelectionTimeoutError` - MongoDB connection failed
- `Address already in use` - Port conflict
- Import errors - Missing dependencies

---

### Issue 2: CORS Errors

**Symptoms:**
```
Access to fetch at 'https://backend.com/api/...' from origin 'https://frontend.com' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

**Cause:**
Backend's `CORS_ORIGINS` environment variable doesn't include your frontend domain.

**Solutions:**

#### A. Update CORS_ORIGINS Environment Variable

**For Render:**
1. Go to Render Dashboard
2. Select your backend service
3. Go to "Environment"
4. Find or add `CORS_ORIGINS`
5. Set value to: `https://your-netlify-app.netlify.app,https://yourdomain.com,http://localhost:3000`
6. Save and wait for redeploy

**For Google Cloud Run:**
```bash
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --update-env-vars "CORS_ORIGINS=https://moneysaarthi.netlify.app,https://moneysaarthi.in,http://localhost:3000"
```

**Important:**
- ✅ Use exact domain (no wildcards)
- ✅ Include protocol (https://)
- ✅ No trailing slashes
- ✅ Comma-separated, no spaces
- ✅ Include localhost for development

#### B. Verify CORS Configuration

Test with curl:
```bash
curl -H "Origin: https://your-frontend-domain.com" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://your-backend-url.com/api/health \
     -v
```

Look for `Access-Control-Allow-Origin` in response headers.

---

### Issue 3: MongoDB Connection Failed

**Symptoms:**
```
pymongo.errors.ServerSelectionTimeoutError: 
[Errno 110] Operation timed out
```

**Causes:**
1. MongoDB Atlas IP whitelist doesn't allow backend's IP
2. Wrong MongoDB connection string
3. Network/firewall issues

**Solutions:**

#### A. Allow All IPs in MongoDB Atlas (Recommended for Cloud Platforms)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Select your cluster
3. Click "Network Access" (left sidebar)
4. Click "Add IP Address"
5. Click "Allow Access from Anywhere"
6. Enter IP: `0.0.0.0/0`
7. Add comment: "Cloud Run / Render deployment"
8. Confirm

**Why?** Cloud platforms (Render, Cloud Run) use dynamic IPs that change frequently.

#### B. Verify MongoDB Connection String

Correct format:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/database?retryWrites=true&w=majority
```

Common mistakes:
- ❌ Forgot to replace `<password>` placeholder
- ❌ Password has special characters (needs URL encoding)
- ❌ Wrong cluster name
- ❌ Missing database name

**URL Encode Special Characters:**

If password is `P@ss!word`, encode as: `P%40ss%21word`

| Character | Encoded |
|-----------|---------|
| `@` | `%40` |
| `:` | `%3A` |
| `/` | `%2F` |
| `?` | `%3F` |
| `#` | `%23` |
| `!` | `%21` |

#### C. Test MongoDB Connection

Create a test script `backend/test_mongo.py`:
```python
import os
from motor.motor_asyncio import AsyncIOMotorClient

async def test_connection():
    mongo_url = os.environ.get('MONGO_URL')
    db_name = os.environ.get('DB_NAME')
    
    print(f"Connecting to: {mongo_url}")
    print(f"Database: {db_name}")
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Try to list collections
    collections = await db.list_collection_names()
    print(f"✅ Connected! Collections: {collections}")
    
if __name__ == "__main__":
    import asyncio
    asyncio.run(test_connection())
```

Run locally:
```bash
export MONGO_URL="your-connection-string"
export DB_NAME="moneysaarthi"
python test_mongo.py
```

---

### Issue 4: Missing Environment Variables

**Symptoms:**
```
KeyError: 'MONGO_URL'
KeyError: 'DB_NAME'
```

**Cause:**
Required environment variables are not set in deployment platform.

**Solution:**

#### Required Environment Variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URL` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `DB_NAME` | Database name | `moneysaarthi` |
| `CORS_ORIGINS` | Allowed frontend domains | `https://app.netlify.app,https://domain.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | `123456-abc.apps.googleusercontent.com` |

#### Set in Render:
1. Dashboard → Service → Environment
2. Add each variable
3. Save (triggers redeploy)

#### Set in Google Cloud Run:
```bash
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --set-env-vars "MONGO_URL=...,DB_NAME=moneysaarthi,CORS_ORIGINS=...,GOOGLE_CLIENT_ID=..."
```

---

### Issue 5: "503 Service Unavailable" or "502 Bad Gateway"

**Symptoms:**
- Backend health check returns 503 or 502
- Render/Cloud Run shows service as "unhealthy"

**Causes:**
1. Container startup timeout
2. Health check failing
3. Application crash during startup

**Solutions:**

#### A. Check Health Check Configuration

**Render** (`render.yaml`):
```yaml
healthCheckPath: /api/health
```

**Google Cloud Run**: Health checks default to `/`

Make sure these endpoints exist and return 200 OK.

#### B. Increase Startup Timeout

**For Google Cloud Run:**
```bash
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --timeout 300
```

#### C. Check Application Logs

Look for startup errors:
- Missing Python packages → Check `requirements.txt`
- Syntax errors → Test locally first
- Import errors → Verify all dependencies installed

---

### Issue 6: Google OAuth Not Working

**Symptoms:**
- Login button doesn't work
- "Invalid client ID" error
- OAuth consent screen doesn't show

**Solutions:**

#### A. Verify Google Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project → APIs & Services → Credentials
3. Find your OAuth 2.0 Client ID
4. Copy the Client ID

#### B. Update Authorized Origins

Add these to "Authorized JavaScript origins":
- `https://your-netlify-app.netlify.app`
- `https://yourdomain.com`
- `http://localhost:3000` (for development)

#### C. Set Environment Variables

**Backend:**
```
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

**Frontend:**
```
REACT_APP_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

Make sure they match!

---

### Issue 7: WebSocket Connection Failed

**Symptoms:**
```
WebSocket connection to 'wss://backend.com/ws/prices' failed
```

**Causes:**
1. Wrong WebSocket URL
2. Backend doesn't support WebSockets
3. Reverse proxy misconfiguration

**Solutions:**

#### A. Update WebSocket URL in Frontend

```env
REACT_APP_WS_URL=wss://your-backend-url.com
```

Use `wss://` (secure WebSocket), not `ws://`

#### B. Verify WebSocket Endpoint

Check `server.py`:
```python
@app.websocket("/ws/prices")
async def websocket_prices(websocket: WebSocket):
    ...
```

Test with a WebSocket client or:
```bash
wscat -c wss://your-backend-url.com/ws/prices
```

---

## 📊 Monitoring and Logging

### Enable Detailed Logging

Add to `backend/server.py` (if not present):
```python
import logging

logging.basicConfig(
    level=logging.DEBUG,  # Change to DEBUG for more details
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

### View Real-Time Logs

**Render:**
```bash
# Dashboard → Service → Logs (live tail)
```

**Google Cloud Run:**
```bash
gcloud run services logs tail money-saarthi-api --region asia-south1
```

---

## 🔧 Testing Tools

### 1. cURL Commands

Test endpoints:
```bash
# Health check
curl https://your-backend-url.com/health

# API health check
curl https://your-backend-url.com/api/health

# Test with CORS headers
curl -H "Origin: https://your-frontend.com" \
     -H "Access-Control-Request-Method: GET" \
     -X OPTIONS \
     https://your-backend-url.com/api/health \
     -v
```

### 2. Postman Collection

Import this into Postman to test all endpoints.

### 3. Local Testing

Run backend locally with production env vars:
```bash
cd backend
export MONGO_URL="your-production-mongodb-url"
export DB_NAME="moneysaarthi"
export CORS_ORIGINS="http://localhost:3000"
uvicorn server:app --host 0.0.0.0 --port 8080 --reload
```

---

## 📝 Deployment Checklist

Before deploying:
- [ ] MongoDB Atlas configured (IP whitelist: `0.0.0.0/0`)
- [ ] Environment variables set in deployment platform
- [ ] Google OAuth authorized origins updated
- [ ] Frontend `.env` or `netlify.toml` has correct backend URL
- [ ] CORS_ORIGINS includes frontend domain
- [ ] Test backend health check endpoint
- [ ] Test MongoDB connection
- [ ] Check deployment logs for errors

---

## 🆘 Still Having Issues?

1. **Check deployment platform status pages:**
   - [Render Status](https://status.render.com/)
   - [Google Cloud Status](https://status.cloud.google.com/)
   - [Netlify Status](https://www.netlifystatus.com/)

2. **Review logs systematically:**
   - Backend startup logs
   - Backend runtime logs
   - Frontend console errors
   - Network tab in browser dev tools

3. **Test components individually:**
   - Can you connect to MongoDB from your local machine?
   - Does backend start locally with production env vars?
   - Do health check endpoints work?

4. **Open an issue on GitHub** with:
   - Error message (full stack trace)
   - Deployment platform (Render/Cloud Run)
   - Environment variable names (not values!)
   - Screenshots of errors

---

**Last Updated**: January 2026
