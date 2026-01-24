# Money Saarthi - Deployment Guide (Netlify + Render)

## 📦 Prerequisites
- GitHub account (to push your code)
- Netlify account (free): https://netlify.com
- Render account (free): https://render.com
- MongoDB Atlas account (free tier): https://mongodb.com/atlas

---

## 🗄️ Step 1: Setup MongoDB Atlas (if not done)

1. Go to https://mongodb.com/atlas and create free account
2. Create a FREE cluster (M0 Sandbox)
3. Set up Database Access (create a user with password)
4. Set up Network Access → Add IP: `0.0.0.0/0` (allow from anywhere)
5. Get your connection string:
   - Click "Connect" → "Drivers" → Copy connection string
   - Replace `<password>` with your actual password
   - Example: `mongodb+srv://username:password@cluster.xxxxx.mongodb.net/moneysaarthi?retryWrites=true&w=majority`

---

## 🚀 Step 2: Push Code to GitHub

```bash
# Initialize git (if not already)
cd "c:\Users\maakt\money saarthi"
git init

# Create .gitignore
echo "node_modules/" >> .gitignore
echo ".env" >> .gitignore
echo "__pycache__/" >> .gitignore
echo "*.pyc" >> .gitignore
echo ".DS_Store" >> .gitignore

# Add and commit
git add .
git commit -m "Initial commit - Money Saarthi"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/money-saarthi.git
git branch -M main
git push -u origin main
```

---

## 🖥️ Step 3: Deploy Backend on Render

1. Go to https://render.com and sign in with GitHub
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo
4. Configure the service:
   - **Name**: `money-saarthi-backend`
   - **Region**: Singapore (closest to India)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free

5. Click **"Advanced"** → Add **Environment Variables**:
   ```
   MONGO_URL = mongodb+srv://user:pass@cluster.mongodb.net/moneysaarthi
   DB_NAME = moneysaarthi
   CORS_ORIGINS = https://your-app.netlify.app
   GOOGLE_CLIENT_ID = your_google_client_id (if using Google login)
   API_PROVIDER = yahoo_finance
   ```

6. Click **"Create Web Service"**
7. Wait for deployment (5-10 minutes first time)
8. Copy your backend URL: `https://money-saarthi-backend.onrender.com`

---

## 🌐 Step 4: Deploy Frontend on Netlify

1. Go to https://netlify.com and sign in with GitHub
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect your GitHub repo
4. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

5. Click **"Show advanced"** → Add **Environment Variables**:
   ```
   REACT_APP_BACKEND_URL = https://money-saarthi-backend.onrender.com
   REACT_APP_WS_URL = wss://money-saarthi-backend.onrender.com
   CI = false
   ```

6. Click **"Deploy site"**
7. Your site will be live at: `https://random-name.netlify.app`

---

## 🔗 Step 5: Connect Custom Domain (BigRock/GoDaddy)

### On Netlify:
1. Go to your site → **Domain settings** → **Add custom domain**
2. Enter your domain: `moneysaarthi.com` (or your domain)
3. Netlify will show DNS records to add

### On BigRock/GoDaddy:
1. Go to DNS Management
2. Add these records:

| Type  | Host | Value                           | TTL  |
|-------|------|---------------------------------|------|
| A     | @    | 75.2.60.5                       | 600  |
| CNAME | www  | your-site-name.netlify.app      | 600  |

3. Wait 10-30 minutes for DNS propagation
4. Enable HTTPS on Netlify (automatic with Let's Encrypt)

### Update CORS after domain setup:
On Render, update `CORS_ORIGINS`:
```
CORS_ORIGINS = https://moneysaarthi.com,https://www.moneysaarthi.com
```

---

## ✅ Step 6: Verify Deployment

1. Visit your Netlify URL or custom domain
2. Test login functionality
3. Check that API calls work (open browser console)
4. Test all major features

### If API not working:
- Check Render logs for errors
- Verify CORS_ORIGINS includes your frontend domain
- Check MongoDB connection string

---

## 🔄 Auto-Deployment

Both services auto-deploy when you push to GitHub:
```bash
git add .
git commit -m "Update feature"
git push
```

---

## 💡 Tips

### Free Tier Limitations:
- **Render Free**: Server sleeps after 15 min inactivity (first request takes ~30s to wake up)
- **Netlify Free**: 100GB bandwidth/month, 300 build minutes/month

### To Upgrade:
- Render Starter ($7/mo) - No sleep, better performance
- Netlify Pro ($19/mo) - More bandwidth, team features

### Environment Variables Quick Reference:

**Render (Backend):**
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `CORS_ORIGINS` - Comma-separated frontend URLs
- `GOOGLE_CLIENT_ID` - For Google OAuth

**Netlify (Frontend):**
- `REACT_APP_BACKEND_URL` - Backend API URL
- `REACT_APP_WS_URL` - WebSocket URL
- `CI` - Set to `false` to ignore warnings

---

## 🆘 Troubleshooting

### "CORS error" in browser:
→ Update `CORS_ORIGINS` on Render with your exact frontend domain

### "Cannot connect to backend":
→ Check Render logs, verify server is running

### "MongoDB connection failed":
→ Verify MongoDB Atlas allows connections from anywhere (0.0.0.0/0)

### Slow first load:
→ Normal for free tier (server sleeping). Upgrade to paid for always-on.
