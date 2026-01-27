# Render Deployment Guide for Money Saarthi Backend

This guide explains how to deploy the Money Saarthi backend on Render using the included `render.yaml` blueprint.

## Prerequisites

1. **Render Account**: Sign up at [render.com](https://render.com)
2. **MongoDB Atlas**: Set up a free MongoDB cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
3. **GitHub Repository**: Your code should be pushed to GitHub
4. **Google OAuth Credentials**: Get from [Google Cloud Console](https://console.cloud.google.com/)

## Step 1: Prepare MongoDB Atlas

1. Create a MongoDB Atlas account and cluster (free M0 tier available)
2. Create a database user with username and password
3. Whitelist all IPs: Go to Network Access → Add IP Address → Allow Access from Anywhere (`0.0.0.0/0`)
4. Get your connection string:
   - Click "Connect" → "Connect your application"
   - Copy the connection string (it will look like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
   - Replace `<password>` with your actual password

## Step 2: Deploy to Render

### Option A: Using Blueprint (Recommended)

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will automatically detect `render.yaml`
5. Click **"Apply"**

### Option B: Manual Setup

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `money-saarthi-backend`
   - **Region**: `Singapore` (closest to India for better latency)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: `Free`

## Step 3: Configure Environment Variables

In Render Dashboard → Your Service → Environment:

### Required Variables:

```
MONGO_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
DB_NAME=moneysaarthi
CORS_ORIGINS=https://your-netlify-app.netlify.app,https://yourdomain.com
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

### Optional Variables:

```
PYTHON_VERSION=3.11
API_PROVIDER=yahoo_finance
SUPER_ADMIN_EMAIL=your-email@gmail.com
```

**Important Notes:**
- Replace `your-netlify-app.netlify.app` with your actual Netlify domain
- Replace `your-google-oauth-client-id` with your actual Google OAuth Client ID
- If you don't set `MONGO_URL`, the backend will try to connect to `mongodb://localhost:27017` (which won't work on Render)
- Multiple CORS origins should be comma-separated with no spaces

## Step 4: Update Frontend Configuration

After your backend is deployed, you'll get a URL like: `https://money-saarthi-backend.onrender.com`

Update your frontend environment variables:

### On Netlify:
Go to Site Settings → Environment Variables:
```
REACT_APP_BACKEND_URL=https://money-saarthi-backend.onrender.com
REACT_APP_WS_URL=wss://money-saarthi-backend.onrender.com
```

### In frontend/netlify.toml:
```toml
[build.environment]
  REACT_APP_BACKEND_URL = "https://money-saarthi-backend.onrender.com"
  REACT_APP_WS_URL = "wss://money-saarthi-backend.onrender.com"
```

## Step 5: Update CORS Origins

After deploying frontend, go back to Render and update `CORS_ORIGINS`:

```
CORS_ORIGINS=https://your-actual-app.netlify.app,https://yourdomain.com,http://localhost:3000
```

## Step 6: Verify Deployment

1. **Check Health Endpoint**: Visit `https://your-backend.onrender.com/health`
   - Should return: `{"status": "healthy", "service": "money-saarthi-api"}`

2. **Check API Health**: Visit `https://your-backend.onrender.com/api/health`
   - Should return: `{"status": "healthy", "service": "money-saarthi-api"}`

3. **Check Root Endpoint**: Visit `https://your-backend.onrender.com/`
   - Should return: `{"status": "ok", "message": "Money Saarthi API is running"}`

4. **View Logs**: Go to Render Dashboard → Your Service → Logs
   - Look for any errors or warnings
   - Should see: "Application startup complete"

## Troubleshooting

### Backend crashes immediately:
- **Check logs** in Render Dashboard
- **Verify MongoDB connection string** is correct and password is properly encoded
- **Check if MongoDB Atlas allows connections** from `0.0.0.0/0`

### CORS errors in browser:
- **Verify `CORS_ORIGINS`** includes your exact frontend domain
- **No trailing slashes** in URLs
- **Restart backend service** after updating environment variables

### Health check failing:
- Render's health check uses `/api/health` by default
- Verify this endpoint is accessible
- Check build logs for any installation errors

### MongoDB connection errors:
```
pymongo.errors.ServerSelectionTimeoutError
```
- MongoDB Atlas IP whitelist doesn't include Render's IPs
- Solution: Set Network Access to `0.0.0.0/0` (allow from anywhere)

### Import errors or missing packages:
- Verify `requirements.txt` is complete
- Check build logs for `pip install` errors
- Render uses Python 3.11 by default

## Performance Tips

### Free Tier Limitations:
- **15-minute inactivity sleep**: Backend will sleep after 15 minutes of no requests
- **Cold start**: First request after sleep takes 30-60 seconds to wake up
- **750 hours/month**: Free tier limit

### Solutions:
1. **Upgrade to Paid Plan** ($7/month Starter) - No sleep, always available
2. **Use a Ping Service**: Services like [UptimeRobot](https://uptimerobot.com/) can ping your backend every 5 minutes to keep it awake
3. **Add Loading State**: Show users "Waking up backend..." message on first load

## Auto-Deployment

Render automatically redeploys when you push to your main branch:

```bash
git add .
git commit -m "Update backend"
git push origin main
```

You can also manually redeploy from Render Dashboard → Manual Deploy.

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MONGO_URL` | Yes* | `mongodb://localhost:27017` | MongoDB connection string |
| `DB_NAME` | Yes* | `moneysaarthi` | Database name |
| `CORS_ORIGINS` | Yes | `*` | Comma-separated allowed origins |
| `GOOGLE_CLIENT_ID` | Recommended | `""` | Google OAuth Client ID |
| `PYTHON_VERSION` | No | `3.11` | Python version |
| `API_PROVIDER` | No | `yahoo_finance` | Stock data provider |
| `SUPER_ADMIN_EMAIL` | No | `""` | Admin user email |

*While these have defaults in code, you **must** set them in production for the app to work correctly.

## Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use environment variables** for all secrets
3. **Rotate MongoDB password** periodically
4. **Restrict CORS** to only your frontend domains
5. **Enable MongoDB Atlas IP whitelist** if possible (though `0.0.0.0/0` is needed for Render)
6. **Use HTTPS** (Render provides this automatically)

## Support

If you encounter issues:
1. Check Render logs for error messages
2. Verify all environment variables are set correctly
3. Test MongoDB connection separately
4. Review the [Render documentation](https://render.com/docs)
5. Open an issue on GitHub

---

**Last Updated**: January 2026
