# 🚀 Quick Deployment Checklist

Use this checklist to ensure your Money Saarthi deployment is configured correctly.

## 📋 Pre-Deployment Setup

### 1. MongoDB Atlas
- [ ] Created MongoDB Atlas account
- [ ] Created free cluster (M0 Sandbox)
- [ ] Created database user with password
- [ ] Set Network Access to `0.0.0.0/0` (Allow from anywhere)
- [ ] Obtained connection string
- [ ] Tested connection string locally

**Connection String Format:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/moneysaarthi?retryWrites=true&w=majority
```

### 2. Google OAuth Setup
- [ ] Created project in Google Cloud Console
- [ ] Configured OAuth consent screen
- [ ] Created OAuth 2.0 Client ID (Web application)
- [ ] Added authorized JavaScript origins:
  - [ ] `http://localhost:3000`
  - [ ] `https://your-netlify-app.netlify.app`
  - [ ] `https://yourdomain.com` (if using custom domain)
- [ ] Copied Client ID

### 3. GitHub Repository
- [ ] Code pushed to GitHub
- [ ] `.env` files are in `.gitignore` (never commit secrets!)
- [ ] `render.yaml` or deployment config ready

---

## 🖥️ Backend Deployment

### Option A: Render

#### Initial Setup
- [ ] Created Render account
- [ ] Connected GitHub repository
- [ ] Created new Web Service
- [ ] Selected `backend` as root directory
- [ ] Set build command: `pip install -r requirements.txt`
- [ ] Set start command: `uvicorn server:app --host 0.0.0.0 --port $PORT`

#### Environment Variables (Render Dashboard → Environment)
- [ ] `MONGO_URL` = `mongodb+srv://...` (your MongoDB connection string)
- [ ] `DB_NAME` = `moneysaarthi`
- [ ] `CORS_ORIGINS` = `https://your-app.netlify.app,http://localhost:3000`
- [ ] `GOOGLE_CLIENT_ID` = `your-client-id.apps.googleusercontent.com`
- [ ] `API_PROVIDER` = `yahoo_finance` (optional)
- [ ] `PYTHON_VERSION` = `3.11` (optional)

#### Verification
- [ ] Service deployed successfully
- [ ] Health check passing: `https://your-backend.onrender.com/health`
- [ ] API health check: `https://your-backend.onrender.com/api/health`
- [ ] No errors in logs

**Copy your backend URL:** `https://your-backend-name.onrender.com`

---

### Option B: Google Cloud Run

#### Initial Setup
- [ ] Installed `gcloud` CLI
- [ ] Logged in: `gcloud auth login`
- [ ] Set project: `gcloud config set project YOUR_PROJECT_ID`
- [ ] Enabled Cloud Run API
- [ ] Enabled Cloud Build API

#### Deploy
```bash
cd backend
gcloud run deploy money-saarthi-api \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated
```

#### Environment Variables (Cloud Console or gcloud)
- [ ] `MONGO_URL` = `mongodb+srv://...`
- [ ] `DB_NAME` = `moneysaarthi`
- [ ] `CORS_ORIGINS` = `https://your-app.netlify.app,http://localhost:3000`
- [ ] `GOOGLE_CLIENT_ID` = `your-client-id.apps.googleusercontent.com`
- [ ] `API_PROVIDER` = `yahoo_finance`

#### Verification
- [ ] Service deployed successfully
- [ ] Health check passing: `https://your-service-xyz.run.app/health`
- [ ] API health check: `https://your-service-xyz.run.app/api/health`
- [ ] No errors in logs: `gcloud run services logs read money-saarthi-api --region asia-south1`

**Copy your backend URL:** `https://money-saarthi-api-xyz.run.app`

---

## 🌐 Frontend Deployment (Netlify)

### Initial Setup
- [ ] Created Netlify account
- [ ] Connected GitHub repository
- [ ] Set base directory: `frontend`
- [ ] Set build command: `npm run build`
- [ ] Set publish directory: `frontend/build`

### Environment Variables (Netlify Dashboard → Site Settings → Environment Variables)
- [ ] `REACT_APP_BACKEND_URL` = `https://your-backend-url.com` (NO trailing slash!)
- [ ] `REACT_APP_WS_URL` = `wss://your-backend-url.com` (Use wss://)
- [ ] `REACT_APP_GOOGLE_CLIENT_ID` = `your-client-id.apps.googleusercontent.com`
- [ ] `CI` = `false` (optional - ignores build warnings)

### File Configuration

#### Update `frontend/netlify.toml`:
```toml
[build.environment]
  REACT_APP_BACKEND_URL = "https://your-actual-backend-url.com"
  REACT_APP_WS_URL = "wss://your-actual-backend-url.com"
  REACT_APP_GOOGLE_CLIENT_ID = "your-actual-client-id.apps.googleusercontent.com"
```

#### Update `frontend/.env.production`:
```env
REACT_APP_BACKEND_URL=https://your-actual-backend-url.com
REACT_APP_WS_URL=wss://your-actual-backend-url.com
REACT_APP_GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
```

### Deployment
- [ ] Triggered deployment (automatic on push or manual)
- [ ] Build completed successfully (check deploy logs)
- [ ] No errors in build logs

**Copy your frontend URL:** `https://your-app-name.netlify.app`

---

## 🔄 Post-Deployment Configuration

### 1. Update Backend CORS

Now that you have your frontend URL, update backend's CORS:

**Render:**
1. Go to Render Dashboard → Your Service → Environment
2. Update `CORS_ORIGINS` to: `https://your-app.netlify.app,https://yourdomain.com,http://localhost:3000`
3. Save (triggers redeploy)

**Google Cloud Run:**
```bash
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --update-env-vars "CORS_ORIGINS=https://your-app.netlify.app,https://yourdomain.com,http://localhost:3000"
```

### 2. Update Google OAuth Authorized Origins

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. APIs & Services → Credentials
3. Click your OAuth 2.0 Client ID
4. Under "Authorized JavaScript origins", ensure these are added:
   - [ ] `https://your-netlify-app.netlify.app`
   - [ ] `https://yourdomain.com` (if using)
   - [ ] `http://localhost:3000`
5. Save

---

## ✅ Final Verification

### Backend Health Checks
```bash
# Test root endpoint
curl https://your-backend-url.com/
# Expected: {"status": "ok", "message": "Money Saarthi API is running"}

# Test health endpoint
curl https://your-backend-url.com/health
# Expected: {"status": "healthy", "service": "money-saarthi-api"}

# Test API health
curl https://your-backend-url.com/api/health
# Expected: {"status": "healthy", "service": "money-saarthi-api"}
```

### Frontend Testing
- [ ] Open your Netlify URL in browser
- [ ] No CORS errors in console (F12 → Console)
- [ ] Homepage loads correctly
- [ ] Can see market data (proves backend connectivity)
- [ ] Google login works
- [ ] WebSocket connection successful (real-time prices updating)

### Browser Console Check (F12)
- [ ] No CORS errors
- [ ] No network errors (ERR_CONNECTION_REFUSED)
- [ ] No 401/403/500 errors
- [ ] WebSocket connected successfully

---

## 🔒 Security Checklist

- [ ] No `.env` files committed to Git
- [ ] MongoDB Atlas network access configured
- [ ] CORS restricted to your domains (not `*`)
- [ ] HTTPS enabled on frontend (automatic with Netlify)
- [ ] HTTPS/WSS used for backend connections
- [ ] Google OAuth restricted to your domains
- [ ] Secrets stored in platform environment variables (not code)

---

## 📊 Monitoring Setup (Optional)

### Uptime Monitoring
- [ ] Set up [UptimeRobot](https://uptimerobot.com/) to ping backend every 5 minutes
  - Keeps Render free tier from sleeping
  - Alerts you if backend goes down

### Error Tracking
- [ ] Set up error tracking (Sentry, etc.) for production errors
- [ ] Configure logging alerts

---

## 🎯 Custom Domain (Optional)

### Backend Custom Domain
**Render:**
1. Dashboard → Your Service → Settings → Custom Domains
2. Add your domain: `api.yourdomain.com`
3. Add CNAME record in your DNS: `api` → `your-app.onrender.com`

**Google Cloud Run:**
1. Domain Mappings → Map Custom Domain
2. Add your domain: `api.yourdomain.com`
3. Verify domain ownership
4. Update DNS records as shown

### Frontend Custom Domain
**Netlify:**
1. Site Settings → Domain Management → Add Custom Domain
2. Add your domain: `yourdomain.com`
3. Update DNS records:
   - A record: `@` → `75.2.60.5`
   - CNAME: `www` → `your-app.netlify.app`
4. Enable HTTPS (automatic)

### Update After Custom Domains
- [ ] Update `CORS_ORIGINS` in backend
- [ ] Update Google OAuth authorized origins
- [ ] Update frontend environment variables
- [ ] Test everything again

---

## 🆘 Troubleshooting

If something doesn't work, see:
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Comprehensive troubleshooting guide
- **Platform-specific guides:**
  - [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md)
  - [GOOGLE_CLOUD_DEPLOYMENT.md](./GOOGLE_CLOUD_DEPLOYMENT.md)
  - [DEPLOYMENT_NETLIFY_RENDER.md](./DEPLOYMENT_NETLIFY_RENDER.md)

---

## 📝 Environment Variables Reference

### Backend (Render/Cloud Run)
| Variable | Required | Example |
|----------|----------|---------|
| `MONGO_URL` | Yes | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `DB_NAME` | Yes | `moneysaarthi` |
| `CORS_ORIGINS` | Yes | `https://app.netlify.app,https://domain.com` |
| `GOOGLE_CLIENT_ID` | Yes | `123-abc.apps.googleusercontent.com` |
| `API_PROVIDER` | No | `yahoo_finance` |
| `PYTHON_VERSION` | No | `3.11` |

### Frontend (Netlify)
| Variable | Required | Example |
|----------|----------|---------|
| `REACT_APP_BACKEND_URL` | Yes | `https://backend.onrender.com` |
| `REACT_APP_WS_URL` | Yes | `wss://backend.onrender.com` |
| `REACT_APP_GOOGLE_CLIENT_ID` | Yes | `123-abc.apps.googleusercontent.com` |
| `CI` | No | `false` |

---

**🎉 Congratulations!** If all checks pass, your Money Saarthi app is live!

**Last Updated**: January 2026
