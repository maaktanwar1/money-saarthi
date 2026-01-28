# ============================================
# GOOGLE CLOUD DEPLOYMENT GUIDE
# Money Saarthi - Full Stack Deployment
# ============================================

## Prerequisites

1. Google Cloud account with billing enabled
2. Google Cloud CLI installed (`gcloud`)
3. Docker installed locally (optional for testing)
4. Dhan API credentials (Access Token + Client ID)

## Step 1: Initial Setup

```bash
# Login to Google Cloud
gcloud auth login

# Create a new project (or use existing)
gcloud projects create moneysaarthi-prod --name="Money Saarthi"

# Set as default project
gcloud config set project moneysaarthi-prod

# Enable required APIs
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  secretmanager.googleapis.com \
  containerregistry.googleapis.com
```

## Step 2: Create Secrets in Secret Manager

```bash
# MongoDB Connection String
echo -n "your-mongodb-connection-string" | \
  gcloud secrets create MONGO_URL --data-file=-

# Dhan API Access Token
echo -n "your-dhan-access-token" | \
  gcloud secrets create DHAN_ACCESS_TOKEN --data-file=-

# Dhan Client ID
echo -n "your-dhan-client-id" | \
  gcloud secrets create DHAN_CLIENT_ID --data-file=-

# Google OAuth Client ID
echo -n "your-google-client-id" | \
  gcloud secrets create GOOGLE_CLIENT_ID --data-file=-

# Grant Cloud Run access to secrets
gcloud projects add-iam-policy-binding moneysaarthi-prod \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

## Step 3: Deploy Backend to Cloud Run

### Option A: Using Cloud Build (Recommended for CI/CD)

```bash
cd backend

# Submit build
gcloud builds submit --config=cloudbuild.yaml

# The build will:
# 1. Build Docker image
# 2. Push to Container Registry
# 3. Deploy to Cloud Run
```

### Option B: Direct Deploy

```bash
cd backend

# Build and push
gcloud builds submit --tag gcr.io/moneysaarthi-prod/backend

# Deploy
gcloud run deploy moneysaarthi-backend \
  --image gcr.io/moneysaarthi-prod/backend \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-secrets="MONGO_URL=MONGO_URL:latest,DHAN_ACCESS_TOKEN=DHAN_ACCESS_TOKEN:latest,DHAN_CLIENT_ID=DHAN_CLIENT_ID:latest"
```

## Step 4: Get Backend URL

```bash
gcloud run services describe moneysaarthi-backend --region asia-south1 --format='value(status.url)'
# Example: https://moneysaarthi-backend-xxxxx-uc.a.run.app
```

## Step 5: Deploy Frontend to Firebase Hosting

```bash
cd frontend

# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (if not already)
firebase init hosting

# Update .env.production with backend URL
echo "REACT_APP_BACKEND_URL=https://moneysaarthi-backend-xxxxx-uc.a.run.app" > .env.production

# Build production bundle
npm run build

# Deploy
firebase deploy --only hosting
```

## Alternative: Frontend on Cloud Storage + Cloud CDN

```bash
cd frontend

# Build
npm run build

# Create bucket
gsutil mb -l asia-south1 gs://moneysaarthi-frontend

# Configure for static hosting
gsutil web set -m index.html -e index.html gs://moneysaarthi-frontend

# Upload files
gsutil -m cp -r build/* gs://moneysaarthi-frontend/

# Make public
gsutil iam ch allUsers:objectViewer gs://moneysaarthi-frontend
```

## Step 6: Configure Custom Domain (Optional)

### For Cloud Run (Backend)

```bash
gcloud beta run domain-mappings create \
  --service moneysaarthi-backend \
  --domain api.moneysaarthi.com \
  --region asia-south1
```

### For Firebase Hosting (Frontend)

```bash
firebase hosting:sites:create moneysaarthi
firebase target:apply hosting moneysaarthi moneysaarthi
firebase deploy --only hosting:moneysaarthi
```

## Environment Variables Reference

### Backend (Cloud Run)
| Variable | Description | Required |
|----------|-------------|----------|
| MONGO_URL | MongoDB connection string | Yes |
| DB_NAME | Database name (default: moneysaarthi) | No |
| DHAN_ACCESS_TOKEN | Dhan API access token | Yes |
| DHAN_CLIENT_ID | Dhan client ID | Yes |
| GOOGLE_CLIENT_ID | Google OAuth client ID | Yes |
| CORS_ORIGINS | Allowed origins | Yes |
| PORT | Server port (auto-set by Cloud Run) | No |

### Frontend (.env.production)
```
REACT_APP_BACKEND_URL=https://your-backend-url.run.app
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
```

## Dhan API Setup

1. Create account at https://dhanhq.co/
2. Go to API section in your dashboard
3. Generate Access Token (valid for 1 day, need to refresh daily)
4. Get your Client ID
5. For production, consider implementing token refresh

### Dhan API Endpoints Used:
- `/v2/marketfeed/quote` - Real-time quotes (1000 instruments/call)
- `/v2/optionchain` - Option chain data
- `/v2/charts/historical` - Historical OHLC data
- `/v2/charts/intraday` - Intraday candles

## Monitoring & Logging

```bash
# View logs
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=moneysaarthi-backend" --limit 50

# Set up alerts
gcloud alpha monitoring policies create \
  --notification-channels=your-channel-id \
  --display-name="High Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-filter="resource.type=cloud_run_revision"
```

## Estimated Costs (asia-south1)

| Service | Usage | Estimated Cost |
|---------|-------|----------------|
| Cloud Run | 100K requests/month | ~$5-10 |
| Cloud Build | 120 min/day free | Free |
| Secret Manager | First 6 versions free | Free |
| Firebase Hosting | 10GB storage, 360MB/day | Free |
| **Total** | | **~$5-15/month** |

## Quick Deploy Script

Save as `deploy.sh`:

```bash
#!/bin/bash
set -e

PROJECT_ID="moneysaarthi-prod"
REGION="asia-south1"

echo "🚀 Deploying Money Saarthi..."

# Backend
echo "📦 Building backend..."
cd backend
gcloud builds submit --config=cloudbuild.yaml --project=$PROJECT_ID

# Get backend URL
BACKEND_URL=$(gcloud run services describe moneysaarthi-backend \
  --region=$REGION --project=$PROJECT_ID --format='value(status.url)')

echo "✅ Backend deployed: $BACKEND_URL"

# Frontend
echo "📦 Building frontend..."
cd ../frontend
echo "REACT_APP_BACKEND_URL=$BACKEND_URL" > .env.production
npm run build
firebase deploy --only hosting

echo "✅ Deployment complete!"
```

## Troubleshooting

### "Permission denied" on secrets
```bash
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### Container fails to start
```bash
# Check logs
gcloud logging read "resource.labels.service_name=moneysaarthi-backend" --limit 20

# Test locally
docker build -t test .
docker run -p 8080:8080 -e PORT=8080 test
```

### CORS errors
Update CORS_ORIGINS environment variable with your frontend domain.
