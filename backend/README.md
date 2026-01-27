# Money Saarthi Backend

FastAPI-based backend for the Money Saarthi F&O trading platform.

## 🚀 Quick Start

### Local Development

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (copy from env.example)
cp env.example .env

# Edit .env with your values:
# - MONGO_URL (MongoDB connection string)
# - DB_NAME (database name)
# - CORS_ORIGINS (frontend URLs)
# - GOOGLE_CLIENT_ID (OAuth client ID)

# Run server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

Server will be available at: `http://localhost:8001`

## 📋 Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URL` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `DB_NAME` | Database name | `moneysaarthi` |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated) | `http://localhost:3000,https://app.netlify.app` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID | `123456-abc.apps.googleusercontent.com` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `API_PROVIDER` | Stock data provider | `yahoo_finance` |
| `PYTHON_VERSION` | Python version | `3.11` |
| `SUPER_ADMIN_EMAIL` | Admin user email | `""` |

## 🌐 Deployment

### Deploy to Render

1. Push code to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com/)
3. New → Blueprint → Select this repo
4. Render will detect `render.yaml`
5. Set environment variables in Render dashboard

**Detailed Guide**: [../RENDER_DEPLOYMENT.md](../RENDER_DEPLOYMENT.md)

### Deploy to Google Cloud Run

```bash
cd backend
gcloud run deploy money-saarthi-api \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated
```

**Detailed Guide**: [../GOOGLE_CLOUD_DEPLOYMENT.md](../GOOGLE_CLOUD_DEPLOYMENT.md)

### Using Docker

```bash
# Build image
docker build -t money-saarthi-backend .

# Run locally
docker run -p 8080:8080 \
  -e MONGO_URL="mongodb://localhost:27017" \
  -e DB_NAME="moneysaarthi" \
  -e CORS_ORIGINS="http://localhost:3000" \
  money-saarthi-backend
```

## 🔍 API Endpoints

### Health Checks
- `GET /` - Root endpoint
- `GET /health` - Health check
- `GET /api/health` - API health check

### Authentication
- `POST /api/auth/google` - Google OAuth login
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Market Data
- `GET /api/stocks` - Stock data
- `GET /api/indices` - Index data
- `GET /api/crypto` - Cryptocurrency data
- `GET /api/scanners/*` - Various market scanners

### WebSocket
- `WS /ws/prices` - Real-time price updates

Full API documentation available at `/docs` (Swagger UI) when server is running.

## 🛠️ Development

### Project Structure

```
backend/
├── server.py           # Main FastAPI application
├── requirements.txt    # Python dependencies
├── Dockerfile         # Docker configuration
├── .dockerignore      # Docker ignore rules
├── Procfile           # Process configuration
├── env.example        # Environment variables template
├── env.yaml           # Production env vars (DO NOT COMMIT)
└── tests/             # Test suite
```

### Running Tests

```bash
pytest tests/
```

### Code Quality

```bash
# Format code
black server.py

# Lint
flake8 server.py

# Type checking
mypy server.py
```

## 📚 Documentation

- **Deployment**: [../DEPLOYMENT_GUIDE.md](../DEPLOYMENT_GUIDE.md)
- **Render**: [../RENDER_DEPLOYMENT.md](../RENDER_DEPLOYMENT.md)
- **Google Cloud**: [../GOOGLE_CLOUD_DEPLOYMENT.md](../GOOGLE_CLOUD_DEPLOYMENT.md)
- **Troubleshooting**: [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md)
- **Checklist**: [../DEPLOYMENT_CHECKLIST.md](../DEPLOYMENT_CHECKLIST.md)

## 🔧 Troubleshooting

### Backend not starting?
1. Check environment variables are set
2. Verify MongoDB connection string
3. Check MongoDB Atlas allows connections from `0.0.0.0/0`
4. Review logs for error messages

### CORS errors?
1. Update `CORS_ORIGINS` to include your frontend domain
2. No trailing slashes in URLs
3. Restart backend after changes

**Full troubleshooting guide**: [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md)

## 🔒 Security

- Never commit `.env` files
- Use environment variables for secrets
- Keep `requirements.txt` updated
- Review security advisories regularly

## 📦 Dependencies

- **FastAPI**: Modern web framework
- **uvicorn**: ASGI server
- **motor**: Async MongoDB driver
- **yfinance**: Stock market data
- **pandas/numpy**: Data processing
- **ta**: Technical analysis indicators
- **google-auth**: OAuth authentication

Full list in `requirements.txt`

## 📄 License

See main repository LICENSE file.

## 🆘 Support

- Check [TROUBLESHOOTING.md](../TROUBLESHOOTING.md)
- Review [deployment guides](../DEPLOYMENT_GUIDE.md)
- Open GitHub issue for bugs

---

**Version**: 1.0.0  
**Python**: 3.11+  
**Last Updated**: January 2026
