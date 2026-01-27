# Google Cloud Run Deployment Guide for Money Saarthi Backend

This guide explains how to deploy the Money Saarthi backend on Google Cloud Run.

## Prerequisites

1. **Google Cloud Account**: Sign up at [cloud.google.com](https://cloud.google.com)
2. **Google Cloud CLI**: Install `gcloud` CLI tool
3. **MongoDB Atlas**: Set up a free MongoDB cluster
4. **Docker**: Install Docker on your local machine
5. **Google OAuth Credentials**: Already configured in Google Cloud Console

## Step 1: Setup Google Cloud Project

```bash
# Install gcloud CLI (if not installed)
# Follow instructions at: https://cloud.google.com/sdk/docs/install

# Login to Google Cloud
gcloud auth login

# Set your project ID
gcloud config set project money-saarthi-api

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

## Step 2: Create Dockerfile (if not exists)

Create `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port (Cloud Run will set PORT env var)
ENV PORT=8080

# Run the application
CMD uvicorn server:app --host 0.0.0.0 --port $PORT
```

## Step 3: Build and Deploy

### Option A: Using gcloud (Recommended)

```bash
# Navigate to backend directory
cd backend

# Deploy to Cloud Run (builds and deploys in one command)
gcloud run deploy money-saarthi-api \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --timeout 300 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars "MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/,DB_NAME=moneysaarthi,CORS_ORIGINS=https://moneysaarthi.netlify.app,GOOGLE_CLIENT_ID=your-client-id,API_PROVIDER=yahoo_finance"
```

### Option B: Using Docker and Container Registry

```bash
# Navigate to backend directory
cd backend

# Build Docker image
docker build -t gcr.io/YOUR_PROJECT_ID/money-saarthi-backend .

# Push to Google Container Registry
docker push gcr.io/YOUR_PROJECT_ID/money-saarthi-backend

# Deploy to Cloud Run
gcloud run deploy money-saarthi-api \
  --image gcr.io/YOUR_PROJECT_ID/money-saarthi-backend \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated
```

## Step 4: Set Environment Variables

After deployment, set environment variables:

```bash
# Set environment variables
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --update-env-vars "MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/moneysaarthi" \
  --update-env-vars "DB_NAME=moneysaarthi" \
  --update-env-vars "CORS_ORIGINS=https://moneysaarthi.netlify.app,https://moneysaarthi.in,http://localhost:3000" \
  --update-env-vars "GOOGLE_CLIENT_ID=517321998192-gu0hj5qc1chlau76fvkqrndslfvrh9ja.apps.googleusercontent.com" \
  --update-env-vars "API_PROVIDER=yahoo_finance"
```

Or use the Cloud Console:
1. Go to [Cloud Run Console](https://console.cloud.google.com/run)
2. Click on your service
3. Click **"EDIT & DEPLOY NEW REVISION"**
4. Go to **"Variables & Secrets"** tab
5. Add environment variables:
   - `MONGO_URL`: Your MongoDB Atlas connection string
   - `DB_NAME`: `moneysaarthi`
   - `CORS_ORIGINS`: Your frontend domain(s) - comma-separated
   - `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID
   - `API_PROVIDER`: `yahoo_finance`

## Step 5: Get Your Service URL

After deployment, you'll get a URL like:
```
https://money-saarthi-api-517321998192.asia-south1.run.app
```

## Step 6: Update Frontend Configuration

Update your frontend environment variables to use the Cloud Run URL:

### In `frontend/.env.production`:
```env
REACT_APP_BACKEND_URL=https://money-saarthi-api-517321998192.asia-south1.run.app
REACT_APP_WS_URL=wss://money-saarthi-api-517321998192.asia-south1.run.app
REACT_APP_GOOGLE_CLIENT_ID=517321998192-gu0hj5qc1chlau76fvkqrndslfvrh9ja.apps.googleusercontent.com
```

### In `frontend/netlify.toml`:
```toml
[build.environment]
  REACT_APP_BACKEND_URL = "https://money-saarthi-api-517321998192.asia-south1.run.app"
  REACT_APP_WS_URL = "wss://money-saarthi-api-517321998192.asia-south1.run.app"
  REACT_APP_GOOGLE_CLIENT_ID = "517321998192-gu0hj5qc1chlau76fvkqrndslfvrh9ja.apps.googleusercontent.com"
```

## Step 7: Update CORS Settings

Important: Update your backend's `CORS_ORIGINS` to include your Netlify domain:

```bash
gcloud run services update money-saarthi-api \
  --region asia-south1 \
  --update-env-vars "CORS_ORIGINS=https://moneysaarthi.netlify.app,https://moneysaarthi.in,https://www.moneysaarthi.in,http://localhost:3000"
```

## Step 8: Verify Deployment

Test your deployment:

```bash
# Get service URL
gcloud run services describe money-saarthi-api --region asia-south1 --format 'value(status.url)'

# Test health endpoint
curl https://money-saarthi-api-517321998192.asia-south1.run.app/health

# Test API health endpoint
curl https://money-saarthi-api-517321998192.asia-south1.run.app/api/health
```

## Troubleshooting

### View Logs
```bash
gcloud run services logs read money-saarthi-api --region asia-south1
```

Or view in Cloud Console:
1. Go to [Cloud Run Console](https://console.cloud.google.com/run)
2. Click on your service
3. Go to **"LOGS"** tab

### Common Issues

#### 1. Container fails to start
**Error**: "Container failed to start. Failed to start and then listen on the port defined by the PORT environment variable."

**Solution**: Ensure your `uvicorn` command uses `$PORT`:
```bash
uvicorn server:app --host 0.0.0.0 --port $PORT
```

#### 2. MongoDB connection timeout
**Error**: `pymongo.errors.ServerSelectionTimeoutError`

**Solutions**:
- Verify MongoDB Atlas allows connections from `0.0.0.0/0`
- Check your connection string is correct
- Ensure password is URL-encoded if it contains special characters

#### 3. CORS errors
**Error**: "Access to fetch at '...' from origin '...' has been blocked by CORS policy"

**Solutions**:
- Verify `CORS_ORIGINS` environment variable is set correctly
- Ensure your Netlify domain is in the list
- No trailing slashes in URLs
- Redeploy after updating CORS settings

#### 4. Cold starts taking too long
**Symptom**: First request takes 10-30 seconds

**Solutions**:
- Set minimum instances: `--min-instances 1` (costs more)
- Use a ping service to keep it warm
- Optimize your Python dependencies

## Cost Optimization

### Free Tier Limits
- **2 million requests per month**
- **360,000 GB-seconds of memory**
- **180,000 vCPU-seconds**

### Cost Calculation
With default settings (1 CPU, 1GB RAM):
- If you get **100,000 requests/month** at **1 second each**
- Cost: ~$0 (within free tier)

### Reduce Costs
1. **Scale to zero**: Use `--min-instances 0` (default)
2. **Reduce memory**: Use `--memory 512Mi` if possible
3. **Reduce CPU**: Use `--cpu 1` (minimum)
4. **Set timeout**: Use `--timeout 60` for faster timeouts

## CI/CD Setup

### Using GitHub Actions

Create `.github/workflows/deploy-backend.yml`:

```yaml
name: Deploy Backend to Cloud Run

on:
  push:
    branches: [ main ]
    paths:
      - 'backend/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Cloud SDK
        uses: google-github-actions/setup-gcloud@v1
        with:
          project_id: ${{ secrets.GCP_PROJECT_ID }}
          service_account_key: ${{ secrets.GCP_SA_KEY }}
          
      - name: Deploy to Cloud Run
        run: |
          cd backend
          gcloud run deploy money-saarthi-api \
            --source . \
            --platform managed \
            --region asia-south1 \
            --allow-unauthenticated
```

## Environment Variables Reference

| Variable | Required | Example |
|----------|----------|---------|
| `MONGO_URL` | Yes | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `DB_NAME` | Yes | `moneysaarthi` |
| `CORS_ORIGINS` | Yes | `https://app.netlify.app,https://domain.com` |
| `GOOGLE_CLIENT_ID` | Yes | `123456789-abc.apps.googleusercontent.com` |
| `API_PROVIDER` | No | `yahoo_finance` |
| `PYTHON_VERSION` | No | `3.11` |

## Monitoring

### View Metrics
1. Go to [Cloud Run Console](https://console.cloud.google.com/run)
2. Click on your service
3. Go to **"METRICS"** tab
4. Monitor:
   - Request count
   - Request latency
   - Instance count
   - CPU utilization
   - Memory utilization

### Set Up Alerts
1. Go to [Cloud Monitoring](https://console.cloud.google.com/monitoring)
2. Create alerting policies for:
   - High error rate (>5% errors)
   - High latency (>2 seconds)
   - Container crashes

## Security Best Practices

1. **Use Secret Manager** for sensitive data:
   ```bash
   # Create secret
   echo -n "mongodb+srv://..." | gcloud secrets create mongo-url --data-file=-
   
   # Grant access to Cloud Run
   gcloud secrets add-iam-policy-binding mongo-url \
     --member=serviceAccount:YOUR_SERVICE_ACCOUNT \
     --role=roles/secretmanager.secretAccessor
   ```

2. **Restrict CORS** to only your domains
3. **Enable VPC connector** for private MongoDB access
4. **Use Cloud Armor** for DDoS protection
5. **Enable Cloud Audit Logs**

## Support

- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Cloud Run Pricing](https://cloud.google.com/run/pricing)
- [Google Cloud Support](https://cloud.google.com/support)

---

**Last Updated**: January 2026
